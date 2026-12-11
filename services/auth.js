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
  const displayName =
    meta.display_name ||
    meta.full_name ||
    (sbUser.email ? sbUser.email.split("@")[0] : "Người chơi FenGo");

  return {
    id: sbUser.id,
    email: sbUser.email || "",
    name: displayName,
    avatarUrl: meta.avatar_url || null,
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

export async function updateUserAvatar(avatarUri) {
  const { data, error } = await supabase.auth.updateUser({
    data: {
      avatar_url: avatarUri,
    },
  });
  if (error) throw error;
  return mapSupabaseUser(data.user);
}

export async function logoutAccount() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function getUserGeoStorageKey(userId) {
  return `@fengo_geo34_albums_v2_${userId}`;
}