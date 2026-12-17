import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

const USED_USERNAMES_KEY = "@fengo_used_usernames_v1";

export function normalizeUsername(name) {
  return (name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

export function normalizeVietnamPhone(raw) {
  const digits = (raw || "").replace(/[\s\-().]/g, "");
  let e164 = digits;

  if (digits.startsWith("0")) {
    e164 = `+84${digits.slice(1)}`;
  } else if (digits.startsWith("84") && !digits.startsWith("+")) {
    e164 = `+${digits}`;
  }

  if (!/^\+84(3|5|7|8|9)\d{8}$/.test(e164)) {
    throw new Error("Số điện thoại chưa hợp lệ (VD: 0912345678).");
  }
  return e164;
}

export function formatVietnamPhoneDisplay(e164) {
  if (!e164) return "";
  const local = e164.startsWith("+84") ? `0${e164.slice(3)}` : e164;
  if (local.length === 10) {
    return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
  }
  return local;
}

function phoneToSyntheticEmail(e164) {
  return `p${e164.replace("+", "")}@phone.fengo.app`;
}

async function getUsedUsernames() {
  const raw = await AsyncStorage.getItem(USED_USERNAMES_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function addUsedUsername(normalized) {
  const list = await getUsedUsernames();
  if (!list.includes(normalized)) {
    list.push(normalized);
    await AsyncStorage.setItem(USED_USERNAMES_KEY, JSON.stringify(list));
  }
}

export function validatePasswordStrength(password) {
  const pwd = password || "";
  const requirements = [
    "tối thiểu 6 ký tự",
    "có ít nhất 1 chữ cái và 1 chữ số",
    "không chứa khoảng trắng đầu/cuối",
  ];

  if (
    pwd.length < 6 ||
    !/[A-Za-z]/.test(pwd) ||
    !/[0-9]/.test(pwd) ||
    pwd.trim() !== pwd
  ) {
    return {
      valid: false,
      message: `Mật khẩu quá yếu. Yêu cầu: ${requirements.join("; ")}.`,
    };
  }

  return { valid: true, message: "" };
}

export function mapSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  const rawPhone = sbUser.phone || meta.phone || "";
  const isSyntheticEmail =
    typeof sbUser.email === "string" &&
    sbUser.email.endsWith("@phone.fengo.app");
  const realEmail = isSyntheticEmail ? "" : sbUser.email || "";

  const displayName =
    meta.display_name ||
    meta.full_name ||
    (rawPhone
      ? formatVietnamPhoneDisplay(rawPhone)
      : realEmail
      ? realEmail.split("@")[0]
      : "Người chơi FenGo");

  const contactLabel = rawPhone
    ? formatVietnamPhoneDisplay(rawPhone)
    : realEmail;

  return {
    id: sbUser.id,
    email: realEmail,
    phone: rawPhone,
    contactLabel,
    name: displayName,
    avatarUrl: meta.avatar_url || null,
    spawnProvinceId: meta.spawn_province_id || null,
  };
}

export async function signUpWithEmail(email, password, displayName) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = displayName.trim();
  const normalized = normalizeUsername(cleanName);

  const usedList = await getUsedUsernames();
  if (usedList.includes(normalized)) {
    throw new Error(`Username "${cleanName}" đã tồn tại, vui lòng chọn username khác.`);
  }

  const pwdCheck = validatePasswordStrength(password);
  if (!pwdCheck.valid) {
    throw new Error(pwdCheck.message);
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        display_name: cleanName,
      },
    },
  });

  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (
      msg.includes("already registered") ||
      msg.includes("user already exists") ||
      msg.includes("email address is already")
    ) {
      throw new Error(`Email "${cleanEmail}" đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.`);
    }
    if (msg.includes("password") || msg.includes("6 characters") || msg.includes("weak")) {
      throw new Error(
        "Mật khẩu quá yếu. Yêu cầu: tối thiểu 6 ký tự, có ít nhất 1 chữ cái và 1 chữ số."
      );
    }
    throw error;
  }

  if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error(`Email "${cleanEmail}" đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.`);
  }

  await addUsedUsername(normalized);
  return mapSupabaseUser(data.user);
}

export async function signUpWithPhone(phone, password, displayName) {
  const e164 = normalizeVietnamPhone(phone);
  const cleanName = displayName.trim();
  const normalized = normalizeUsername(cleanName);

  const usedList = await getUsedUsernames();
  if (usedList.includes(normalized)) {
    throw new Error(`Username "${cleanName}" đã tồn tại, vui lòng chọn username khác.`);
  }

  const pwdCheck = validatePasswordStrength(password);
  if (!pwdCheck.valid) {
    throw new Error(pwdCheck.message);
  }

  // Try native Supabase phone signUp first
  let { data, error } = await supabase.auth.signUp({
    phone: e164,
    password,
    options: {
      data: {
        display_name: cleanName,
        phone: e164,
        auth_method: "phone",
      },
    },
  });

  // Seamless fallback when Supabase Phone/SMS provider is not configured on backend
  if (error) {
    const msg = (error.message || "").toLowerCase();
    const isPhoneProviderDisabled =
      msg.includes("phone") &&
      (msg.includes("disabled") ||
        msg.includes("unsupported") ||
        msg.includes("provider") ||
        msg.includes("sms"));

    if (isPhoneProviderDisabled) {
      const syntheticRes = await supabase.auth.signUp({
        email: phoneToSyntheticEmail(e164),
        password,
        options: {
          data: {
            display_name: cleanName,
            phone: e164,
            auth_method: "phone",
          },
        },
      });
      data = syntheticRes.data;
      error = syntheticRes.error;
    }
  }

  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (
      msg.includes("already registered") ||
      msg.includes("user already exists") ||
      msg.includes("already exists")
    ) {
      throw new Error(
        "Số điện thoại này đã được đăng ký. Vui lòng đăng nhập hoặc dùng số khác."
      );
    }
    if (msg.includes("password") || msg.includes("6 characters") || msg.includes("weak")) {
      throw new Error(
        "Mật khẩu quá yếu. Yêu cầu: tối thiểu 6 ký tự, có ít nhất 1 chữ cái và 1 chữ số."
      );
    }
    throw error;
  }

  if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error(
      "Số điện thoại này đã được đăng ký. Vui lòng đăng nhập hoặc dùng số khác."
    );
  }

  await addUsedUsername(normalized);
  return mapSupabaseUser(data.user);
}

export async function signInWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("email not confirmed")) {
      throw new Error("Email chưa được xác nhận. Vui lòng mở hộp thư và bấm link xác nhận.");
    }
    if (msg.includes("invalid login credentials")) {
      throw new Error("Sai email hoặc mật khẩu. Vui lòng kiểm tra và thử lại.");
    }
    throw error;
  }

  return mapSupabaseUser(data.user);
}

export async function signInWithPhone(phone, password) {
  const e164 = normalizeVietnamPhone(phone);

  // Try native phone login first
  const nativeRes = await supabase.auth.signInWithPassword({
    phone: e164,
    password,
  });
  if (!nativeRes.error && nativeRes.data?.user) {
    return mapSupabaseUser(nativeRes.data.user);
  }

  // Fallback to synthetic phone account if registered when SMS provider was off
  const fallbackRes = await supabase.auth.signInWithPassword({
    email: phoneToSyntheticEmail(e164),
    password,
  });
  if (!fallbackRes.error && fallbackRes.data?.user) {
    return mapSupabaseUser(fallbackRes.data.user);
  }

  throw new Error("Số điện thoại hoặc mật khẩu chưa đúng, thử lại nhé");
}

export async function updateUserAvatar(avatarUri) {
  const { data, error } = await supabase.auth.updateUser({
    data: {
      avatar_url: avatarUri,
    },
  });
  if (error) throw error;
  return mapSupabaseUser(data.user);
}

export async function updateUserSpawnProvince(provinceId) {
  const { data, error } = await supabase.auth.updateUser({
    data: {
      spawn_province_id: provinceId,
    },
  });
  if (error) throw error;
  return mapSupabaseUser(data.user);
}

export async function sendPasswordResetEmail(email) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error("Vui lòng nhập email để khôi phục mật khẩu.");
  }
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
  if (error) throw error;
}

export async function logoutAccount() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function getUserGeoStorageKey(userId) {
  return `@fengo_geo34_albums_v2_${userId}`;
}

export function getUserProfileStorageKey(userId) {
  return `@fengo_user_profile_v1_${userId}`;
}

export function getUserCardsStorageKey(userId) {
  return `@fengo_card_collections_v1_${userId}`;
}

export function getUserFeedStorageKey(userId) {
  return `@fengo_activity_feed_v1_${userId}`;
}
