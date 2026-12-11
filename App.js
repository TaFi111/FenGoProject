import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as MediaLibrary from "expo-media-library";
import * as ImagePicker from "expo-image-picker";
import { verifyImageWithText } from "./services/aiVerify";
import { supabase } from "./services/supabase";
import {
  mapSupabaseUser,
  signUpWithEmail,
  signInWithEmail,
  updateUserAvatar,
  logoutAccount,
  getUserGeoStorageKey,
} from "./services/auth";
import { GEO_34_COLLECTIONS, GEO_BADGES } from "./data/geo34";

export default function App() {
  const [booting, setBooting] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [screen, setScreen] = useState("home"); // "home" | "profile"

  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPerm, requestMediaPerm] = MediaLibrary.usePermissions();
  const [tab, setTab] = useState("camera"); // "camera" | "collection"
  const [regionFilter, setRegionFilter] = useState("Tất cả");
  const [photo, setPhoto] = useState(null);
  const [userText, setUserText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [geoAlbums, setGeoAlbums] = useState({});
  const [callTimestamps, setCallTimestamps] = useState([]);

  const [selectedProvince, setSelectedProvince] = useState(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [savingImage, setSavingImage] = useState(false);

  const cameraRef = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(mapSupabaseUser(session?.user));
      setBooting(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setCurrentUser(mapSupabaseUser(session?.user));
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setGeoAlbums({});
      setPhoto(null);
      setUserText("");
      setResult(null);
      setScreen("home");
      return;
    }

    (async () => {
      const key = getUserGeoStorageKey(currentUser.id);
      const raw = await AsyncStorage.getItem(key);
      setGeoAlbums(raw ? JSON.parse(raw) : {});
    })();
  }, [currentUser]);

  const handleChangeLoggedInAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Thiếu quyền Thư viện ảnh",
        "Cần cấp quyền truy cập ảnh để đổi avatar nhé!"
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });

    if (res.canceled || !res.assets?.length) return;

    try {
      const updatedUser = await updateUserAvatar(res.assets[0].uri);
      setCurrentUser(updatedUser);
      Alert.alert("Đã cập nhật Avatar ✨", "Ảnh đại diện mới đã được lưu cho tài khoản!");
    } catch (err) {
      Alert.alert("Lỗi cập nhật", err.message || "Không thể đổi avatar lúc này.");
    }
  };

  const handleEmailAuth = async () => {
    if (authLoading) return;
    const email = emailInput.trim();
    const password = passwordInput;

    if (authMode === "register" && !displayNameInput.trim()) {
      Alert.alert("Thiếu username", "Vui lòng nhập username để đăng ký.");
      return;
    }
    if (!email) {
      Alert.alert("Thiếu email", "Vui lòng nhập email.");
      return;
    }
    if (!password) {
      Alert.alert(
        authMode === "register" ? "Mật khẩu quá yếu" : "Sai email hoặc mật khẩu",
        authMode === "register"
          ? "Vui lòng nhập mật khẩu. Yêu cầu: tối thiểu 6 ký tự, có ít nhất 1 chữ cái và 1 chữ số."
          : "Vui lòng nhập mật khẩu."
      );
      return;
    }

    try {
      setAuthLoading(true);
      if (authMode === "register") {
        const user = await signUpWithEmail(email, password, displayNameInput);
        if (user) {
          Alert.alert("Tạo tài khoản thành công", `Chào mừng ${user.name} đến với FenGo!`);
        } else {
          Alert.alert("Kiểm tra hộp thư", "Vui lòng xác nhận email trước khi đăng nhập.");
        }
      } else {
        await signInWithEmail(email, password);
      }
      setPasswordInput("");
    } catch (err) {
      const errorMsg = err.message || "Vui lòng kiểm tra lại thông tin đã nhập.";
      let errorTitle = authMode === "register" ? "Không thể đăng ký" : "Sai email hoặc mật khẩu";

      if (errorMsg.startsWith("Sai email hoặc mật khẩu")) {
        errorTitle = "Sai email hoặc mật khẩu";
      } else if (errorMsg.includes("Username")) {
        errorTitle = "Username đã tồn tại";
      } else if (errorMsg.includes("đã được đăng ký")) {
        errorTitle = "Email đã đăng ký";
      } else if (errorMsg.includes("Mật khẩu quá yếu")) {
        errorTitle = "Mật khẩu quá yếu";
      }

      Alert.alert(errorTitle, errorMsg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAccount();
      setCurrentUser(null);
      setScreen("home");
      setTab("camera");
    } catch (err) {
      Alert.alert("Lỗi", "Không thể đăng xuất lúc này.");
    }
  };

  const savePhotoToGeoAlbum = async (aiRes, rawInput, photoUri) => {
    if (!currentUser) return { matched: false };

    const searchStr = `${aiRes.standardName} ${rawInput} ${
      aiRes.detectedProvince || ""
    }`.toLowerCase();

    const matchedGeo = GEO_34_COLLECTIONS.find(
      (g) =>
        (aiRes.detectedProvince &&
          g.name.toLowerCase().includes(aiRes.detectedProvince.toLowerCase())) ||
        g.keywords.some((kw) => searchStr.includes(kw))
    );

    if (!matchedGeo) {
      return { matched: false };
    }

    const existingAlbum = geoAlbums[matchedGeo.id];
    const isFirstUnlock = !existingAlbum || existingAlbum.photos.length === 0;
    const earnedXP = isFirstUnlock ? matchedGeo.xp : 15;

    const newPhotoItem = {
      id: `photo_${Date.now()}`,
      uri: photoUri,
      caption: aiRes.standardName || rawInput.trim(),
      capturedAt: new Date().toLocaleString("vi-VN"),
    };

    const updatedAlbum = {
      provinceId: matchedGeo.id,
      provinceName: matchedGeo.name,
      region: matchedGeo.region,
      totalXpEarned: (existingAlbum?.totalXpEarned || 0) + earnedXP,
      photos: [newPhotoItem, ...(existingAlbum?.photos || [])],
    };

    const updatedAll = { ...geoAlbums, [matchedGeo.id]: updatedAlbum };
    setGeoAlbums(updatedAll);
    await AsyncStorage.setItem(
      getUserGeoStorageKey(currentUser.id),
      JSON.stringify(updatedAll)
    );

    const newUnlockedCount = Object.keys(updatedAll).filter(
      (id) => updatedAll[id]?.photos?.length > 0
    ).length;
    const newlyUnlockedBadge = isFirstUnlock
      ? GEO_BADGES.find((b) => b.target === newUnlockedCount)
      : null;

    return {
      matched: true,
      provinceName: matchedGeo.name,
      isFirstUnlock,
      earnedXP,
      totalPhotos: updatedAlbum.photos.length,
      newlyUnlockedBadge,
    };
  };

  const handleDownloadPhoto = async (uri) => {
    if (savingImage) return;
    try {
      setSavingImage(true);
      let perm = mediaPerm;
      if (!perm?.granted) {
        perm = await requestMediaPerm();
      }
      if (!perm?.granted) {
        Alert.alert(
          "Thiếu quyền Thư viện ảnh",
          "Cần cấp quyền lưu ảnh để tải ảnh từ album về điện thoại nhé!"
        );
        setSavingImage(false);
        return;
      }

      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Đã lưu thành công 📥", "Ảnh đã được tải về thư viện ảnh trên máy!");
    } catch (err) {
      Alert.alert("Lỗi lưu ảnh", "Không thể lưu ảnh lúc này, thử lại nhé!");
    } finally {
      setSavingImage(false);
    }
  };

  if (booting) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  // Màn hình Đăng nhập / Đăng ký
  if (!currentUser) {
    return (
      <KeyboardAvoidingView
        style={styles.authContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.authScroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.brandTitle}>FenGo 🗺️</Text>
          <Text style={styles.brandSub}>
            Đăng nhập bằng Email & Mật khẩu để lưu album 34 tỉnh riêng
          </Text>

          <View style={styles.authCard}>
            <View style={styles.authSwitchRow}>
              <TouchableOpacity
                style={[styles.authSwitchBtn, authMode === "login" && styles.authSwitchActive]}
                onPress={() => setAuthMode("login")}
              >
                <Text style={styles.authSwitchText}>Đăng nhập</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.authSwitchBtn, authMode === "register" && styles.authSwitchActive]}
                onPress={() => setAuthMode("register")}
              >
                <Text style={styles.authSwitchText}>Đăng ký mới</Text>
              </TouchableOpacity>
            </View>

            {authMode === "register" && (
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#71717a"
                value={displayNameInput}
                onChangeText={setDisplayNameInput}
                editable={!authLoading}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#71717a"
              keyboardType="email-address"
              autoCapitalize="none"
              value={emailInput}
              onChangeText={setEmailInput}
              editable={!authLoading}
            />

            <TextInput
              style={styles.input}
              placeholder="Mật khẩu"
              placeholderTextColor="#71717a"
              secureTextEntry
              value={passwordInput}
              onChangeText={setPasswordInput}
              editable={!authLoading}
            />

            <TouchableOpacity
              style={[styles.btn, { width: "100%", alignItems: "center" }]}
              onPress={handleEmailAuth}
              disabled={authLoading}
            >
              {authLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>
                  {authMode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  const unlockedCount = GEO_34_COLLECTIONS.filter(
    (g) => (geoAlbums[g.id]?.photos?.length || 0) > 0
  ).length;
  const totalPhotosCount = Object.values(geoAlbums).reduce(
    (sum, alb) => sum + (alb.photos?.length || 0),
    0
  );
  const totalXP = Object.values(geoAlbums).reduce(
    (sum, alb) => sum + (alb.totalXpEarned || 0),
    0
  );

  // Trang Profile riêng (mở khi bấm icon Avatar ở trang chủ)
  if (screen === "profile") {
    return (
      <View style={styles.container}>
        <View style={styles.profileTopBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setScreen("home")}
          >
            <Text style={styles.backBtnText}>← Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.profileHeaderTitle}>Hồ sơ cá nhân</Text>
          <View style={{ width: 76 }} />
        </View>

        <ScrollView contentContainerStyle={styles.profileScroll}>
          <View style={styles.profileHeroCard}>
            <TouchableOpacity
              onPress={handleChangeLoggedInAvatar}
              activeOpacity={0.85}
              style={styles.bigAvatarWrap}
            >
              {currentUser.avatarUrl ? (
                <Image
                  source={{ uri: currentUser.avatarUrl }}
                  style={styles.bigAvatarImg}
                />
              ) : (
                <View style={styles.bigAvatarPlaceholder}>
                  <Text style={styles.bigAvatarLetter}>
                    {currentUser.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.cameraEditBadge}>
                <Text style={styles.cameraEditBadgeText}>📷</Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.profileUsername}>{currentUser.name}</Text>
            <Text style={styles.profileEmail}>{currentUser.email}</Text>

            <TouchableOpacity
              style={styles.changeAvtBtn}
              onPress={handleChangeLoggedInAvatar}
            >
              <Text style={styles.changeAvtBtnText}>Đổi ảnh đại diện</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalXP}</Text>
              <Text style={styles.statLabel}>Tổng XP</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{unlockedCount}/34</Text>
              <Text style={styles.statLabel}>Tỉnh đã mở</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalPhotosCount}</Text>
              <Text style={styles.statLabel}>Ảnh địa danh</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutFullBtn} onPress={handleLogout}>
            <Text style={styles.logoutFullBtnText}>Đăng xuất tài khoản</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>FenGo cần quyền mở Camera để săn thẻ địa lý</Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Cấp quyền Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const data = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,
      });
      setPhoto(data);
      setResult(null);
    }
  };

  const handleVerify = async () => {
    if (loading) return;
    if (!userText.trim()) {
      Alert.alert("Thiếu thông tin", "Nhập tên cảnh đẹp vừa chụp trước nhé!");
      return;
    }

    const now = Date.now();
    const recentCalls = callTimestamps.filter((t) => now - t < 60000);
    if (recentCalls.length >= 12) {
      Alert.alert("Chậm lại chút", "Đang kiểm tra hơi nhanh, đợi vài giây rồi bấm tiếp nhé!");
      return;
    }

    setCallTimestamps([...recentCalls, now]);
    setLoading(true);
    const aiRes = await verifyImageWithText(photo.base64, userText);

    if (aiRes.isMatch) {
      const saveInfo = await savePhotoToGeoAlbum(aiRes, userText, photo.uri);
      setResult({ ...aiRes, saveInfo });
      if (saveInfo.newlyUnlockedBadge) {
        Alert.alert(
          `${saveInfo.newlyUnlockedBadge.icon} Mở khóa Huy hiệu mới!`,
          `Chúc mừng ${currentUser.name} đạt danh hiệu "${saveInfo.newlyUnlockedBadge.title}" (${saveInfo.newlyUnlockedBadge.subtitle})!`
        );
      }
    } else {
      setResult(aiRes);
    }
    setLoading(false);
  };

  const resetCamera = () => {
    if (loading) return;
    setPhoto(null);
    setUserText("");
    setResult(null);
  };

  const filteredGeo =
    regionFilter === "Tất cả"
      ? GEO_34_COLLECTIONS
      : GEO_34_COLLECTIONS.filter((g) => g.region === regionFilter);

  const currentAlbum = selectedProvince ? geoAlbums[selectedProvince.id] : null;
  const currentPhotos = currentAlbum?.photos || [];
  const activePhoto = currentPhotos[activePhotoIndex] || null;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header trang chủ tối giản: chỉ hiện icon Avatar + XP */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => setScreen("profile")}
          activeOpacity={0.8}
          accessibilityLabel="Mở trang cá nhân"
        >
          {currentUser.avatarUrl ? (
            <Image
              source={{ uri: currentUser.avatarUrl }}
              style={styles.smallAvatarImg}
            />
          ) : (
            <View style={styles.smallAvatar}>
              <Text style={styles.smallAvatarText}>
                {currentUser.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>
            ⚡ {totalXP} XP • {unlockedCount}/34
          </Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "camera" && styles.tabActive]}
          onPress={() => setTab("camera")}
        >
          <Text style={styles.tabText}>Chụp Địa Danh</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "collection" && styles.tabActive]}
          onPress={() => setTab("collection")}
        >
          <Text style={styles.tabText}>
            Bản Đồ 34 Tỉnh ({unlockedCount}/34)
          </Text>
        </TouchableOpacity>
      </View>

      {tab === "camera" ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {!photo ? (
            <View style={styles.cameraBox}>
              <CameraView style={styles.camera} ref={cameraRef} facing="back" />
              <Text style={styles.hintText}>
                Chụp cảnh nổi tiếng của tỉnh để mở & thêm ảnh vào Album
              </Text>
              <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
                <View style={styles.captureInner} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.previewBox}>
              <Image source={{ uri: photo.uri }} style={styles.previewImg} />

              <TextInput
                style={styles.input}
                placeholder="Nhập tên cảnh đẹp vừa chụp (VD: Cầu Rồng, Hồ Gươm...)"
                placeholderTextColor="#888"
                value={userText}
                onChangeText={setUserText}
                editable={!loading}
              />

              {loading ? (
                <ActivityIndicator size="large" color="#10b981" style={{ marginVertical: 10 }} />
              ) : (
                <View style={styles.row}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnGray]}
                    onPress={resetCamera}
                    disabled={loading}
                  >
                    <Text style={styles.btnText}>Chụp lại</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.btn}
                    onPress={handleVerify}
                    disabled={loading}
                  >
                    <Text style={styles.btnText}>Lưu vào Album</Text>
                  </TouchableOpacity>
                </View>
              )}

              {result && (
                <View
                  style={[
                    styles.cardResult,
                    result.isMatch && result.saveInfo?.matched ? styles.cardOk : styles.cardFail,
                  ]}
                >
                  <Text style={styles.cardTitle}>
                    {!result.isMatch
                      ? "❌ Chưa khớp ảnh"
                      : result.saveInfo?.matched
                      ? `✅ Đã lưu vào Album ${result.saveInfo.provinceName} (+${result.saveInfo.earnedXP} XP)`
                      : "⚠️ Ảnh khớp nhưng chưa nhận ra thuộc tỉnh nào"}
                  </Text>
                  {result.saveInfo?.matched ? (
                    <Text style={styles.cardGeo}>
                      📸 Tổng ảnh trong Album {result.saveInfo.provinceName}:{" "}
                      {result.saveInfo.totalPhotos} ảnh
                    </Text>
                  ) : null}
                  <Text style={styles.cardSub}>{result.reason}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.collectionScroll}>
          <View style={styles.badgeSection}>
            <View style={styles.badgeHeaderRow}>
              <Text style={styles.sectionTitle}>🏆 Huy hiệu Khám Phá Việt Nam</Text>
              <Text style={styles.photoCounter}>{totalPhotosCount} ảnh đã lưu</Text>
            </View>
            <View style={styles.badgeRow}>
              {GEO_BADGES.map((badge) => {
                const achieved = unlockedCount >= badge.target;
                return (
                  <View
                    key={badge.id}
                    style={[
                      styles.badgeCard,
                      achieved
                        ? { borderColor: badge.color, backgroundColor: "#1e293b" }
                        : styles.badgeLocked,
                    ]}
                  >
                    <Text style={styles.badgeIcon}>{achieved ? badge.icon : "🔒"}</Text>
                    <Text style={styles.badgeTitle} numberOfLines={1}>
                      {badge.title}
                    </Text>
                    <Text style={styles.badgeTarget}>
                      {Math.min(unlockedCount, badge.target)}/{badge.target} tỉnh
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {["Tất cả", "Miền Bắc", "Miền Trung", "Tây Nguyên", "Miền Nam"].map((reg) => (
              <TouchableOpacity
                key={reg}
                style={[styles.filterChip, regionFilter === reg && styles.filterChipActive]}
                onPress={() => setRegionFilter(reg)}
              >
                <Text style={styles.filterText}>{reg}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.grid}>
            {filteredGeo.map((geo) => {
              const album = geoAlbums[geo.id];
              const photos = album?.photos || [];
              const hasPhotos = photos.length > 0;

              return (
                <TouchableOpacity
                  key={geo.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelectedProvince(geo);
                    setActivePhotoIndex(0);
                  }}
                  style={[styles.collectCard, hasPhotos ? styles.cardUnlocked : styles.cardLocked]}
                >
                  {hasPhotos ? (
                    <View style={styles.coverWrapper}>
                      <Image source={{ uri: photos[0].uri }} style={styles.collectImg} />
                      <View style={styles.countPill}>
                        <Text style={styles.countPillText}>🖼️ {photos.length}</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.lockedPlaceholder}>
                      <Text style={styles.lockIcon}>📍</Text>
                    </View>
                  )}
                  <Text style={styles.collectName}>{geo.name}</Text>
                  <Text style={styles.collectMeta}>
                    {hasPhotos ? "Mở Album" : `${geo.region} • +${geo.xp} XP`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      )}

      <Modal
        visible={Boolean(selectedProvince)}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedProvince(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{selectedProvince?.name}</Text>
                <Text style={styles.modalSub}>
                  {selectedProvince?.region} • {currentPhotos.length} ảnh trong album
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setSelectedProvince(null)}
              >
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            {currentPhotos.length === 0 ? (
              <View style={styles.emptyAlbumBox}>
                <Text style={styles.emptyIcon}>🗺️</Text>
                <Text style={styles.emptyTitle}>Chưa có ảnh nào ở {selectedProvince?.name}</Text>
                <TouchableOpacity
                  style={[styles.btn, { marginTop: 16 }]}
                  onPress={() => {
                    setSelectedProvince(null);
                    setTab("camera");
                  }}
                >
                  <Text style={styles.btnText}>Mở Camera đi săn ngay</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ alignItems: "center" }}>
                {activePhoto && (
                  <>
                    <Image source={{ uri: activePhoto.uri }} style={styles.modalMainImg} />
                    <Text style={styles.photoTime}>Chụp lúc: {activePhoto.capturedAt}</Text>

                    <TouchableOpacity
                      style={styles.downloadBtn}
                      onPress={() => handleDownloadPhoto(activePhoto.uri)}
                      disabled={savingImage}
                    >
                      <Text style={styles.downloadBtnText}>
                        {savingImage ? "Đang lưu về máy..." : "📥 Tải ảnh này về điện thoại"}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}

                {currentPhotos.length > 1 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.thumbRow}
                  >
                    {currentPhotos.map((p, idx) => (
                      <TouchableOpacity
                        key={p.id}
                        onPress={() => setActivePhotoIndex(idx)}
                        style={[
                          styles.thumbWrap,
                          idx === activePhotoIndex && styles.thumbActive,
                        ]}
                      >
                        <Image source={{ uri: p.uri }} style={styles.thumbImg} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111", paddingTop: 52 },
  center: { flex: 1, backgroundColor: "#111", justifyContent: "center", alignItems: "center" },
  permText: { color: "#fff", marginBottom: 14, fontSize: 15 },

  // Auth styles
  authContainer: { flex: 1, backgroundColor: "#111" },
  authScroll: { flexGrow: 1, justifyContent: "center", padding: 22 },
  brandTitle: { color: "#fff", fontSize: 32, fontWeight: "bold", textAlign: "center" },
  brandSub: {
    color: "#9ca3af",
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 24,
  },
  authCard: {
    backgroundColor: "#18181b",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "#27272a",
  },
  authSwitchRow: {
    flexDirection: "row",
    backgroundColor: "#27272a",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  authSwitchBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 9 },
  authSwitchActive: { backgroundColor: "#10b981" },
  authSwitchText: { color: "#fff", fontWeight: "bold", fontSize: 13 },

  // Home top bar (icon avatar + XP)
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  smallAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  smallAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#10b981",
  },
  smallAvatarText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  // Profile screen styles
  profileTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  backBtn: {
    backgroundColor: "#1f1f1f",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  backBtnText: { color: "#e5e7eb", fontWeight: "600", fontSize: 13 },
  profileHeaderTitle: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  profileScroll: { paddingHorizontal: 20, paddingBottom: 40 },
  profileHeroCard: {
    backgroundColor: "#18181b",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#27272a",
    marginBottom: 16,
  },
  bigAvatarWrap: { position: "relative", marginBottom: 14 },
  bigAvatarImg: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2.5,
    borderColor: "#10b981",
  },
  bigAvatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  bigAvatarLetter: { color: "#fff", fontSize: 36, fontWeight: "bold" },
  cameraEditBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#27272a",
    borderWidth: 1.5,
    borderColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  cameraEditBadgeText: { fontSize: 14 },
  profileUsername: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  profileEmail: { color: "#9ca3af", fontSize: 13, marginTop: 4 },
  changeAvtBtn: {
    marginTop: 16,
    backgroundColor: "#27272a",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  changeAvtBtnText: { color: "#34d399", fontWeight: "bold", fontSize: 13 },
  statsCard: {
    flexDirection: "row",
    backgroundColor: "#18181b",
    borderRadius: 20,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: "#27272a",
    marginBottom: 22,
  },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  statLabel: { color: "#9ca3af", fontSize: 12, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: "#27272a" },
  logoutFullBtn: {
    backgroundColor: "#7f1d1d",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#991b1b",
  },
  logoutFullBtnText: { color: "#fecaca", fontWeight: "bold", fontSize: 15 },

  xpBadge: { backgroundColor: "#064e3b", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  xpText: { color: "#34d399", fontWeight: "bold", fontSize: 12 },
  tabBar: {
    flexDirection: "row",
    marginHorizontal: 20,
    backgroundColor: "#1f1f1f",
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabActive: { backgroundColor: "#10b981" },
  tabText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  scrollContent: { flexGrow: 1, alignItems: "center", paddingBottom: 30 },
  cameraBox: { alignItems: "center", width: "100%", marginTop: 6 },
  camera: { width: 330, height: 330, borderRadius: 28, overflow: "hidden" },
  hintText: {
    color: "#9ca3af",
    fontSize: 12,
    textAlign: "center",
    marginTop: 14,
    paddingHorizontal: 32,
  },
  captureBtn: {
    marginTop: 22,
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#fff" },
  previewBox: { alignItems: "center", width: "90%" },
  previewImg: { width: 240, height: 240, borderRadius: 24, marginBottom: 14 },
  input: {
    width: "100%",
    backgroundColor: "#222",
    color: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  row: { flexDirection: "row", gap: 12 },
  btn: { backgroundColor: "#10b981", paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12 },
  btnGray: { backgroundColor: "#444" },
  btnText: { color: "#fff", fontWeight: "bold" },
  cardResult: { marginTop: 16, padding: 14, borderRadius: 14, width: "100%" },
  cardOk: { backgroundColor: "#064e3b" },
  cardFail: { backgroundColor: "#7f1d1d" },
  cardTitle: { color: "#fff", fontWeight: "bold", fontSize: 15, marginBottom: 4 },
  cardGeo: { color: "#6ee7b7", fontWeight: "600", fontSize: 13, marginBottom: 4 },
  cardSub: { color: "#e5e7eb", fontSize: 13 },

  collectionScroll: { paddingBottom: 30 },
  badgeSection: { paddingHorizontal: 20, marginBottom: 14 },
  badgeHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  photoCounter: { color: "#9ca3af", fontSize: 12 },
  badgeRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  badgeCard: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
  },
  badgeLocked: { backgroundColor: "#18181b", borderColor: "#27272a", opacity: 0.65 },
  badgeIcon: { fontSize: 24, marginBottom: 4 },
  badgeTitle: { color: "#fff", fontWeight: "bold", fontSize: 11, textAlign: "center" },
  badgeTarget: { color: "#9ca3af", fontSize: 11, marginTop: 2 },

  filterRow: { paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  filterChip: {
    backgroundColor: "#222",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  filterChipActive: { backgroundColor: "#10b981" },
  filterText: { color: "#fff", fontSize: 12, fontWeight: "600" },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  collectCard: {
    width: "48%",
    borderRadius: 18,
    padding: 10,
    marginBottom: 14,
    alignItems: "center",
  },
  cardUnlocked: { backgroundColor: "#1f2937", borderWidth: 1, borderColor: "#10b981" },
  cardLocked: { backgroundColor: "#18181b", opacity: 0.72 },
  coverWrapper: { width: "100%", position: "relative", marginBottom: 8 },
  collectImg: { width: "100%", height: 115, borderRadius: 12 },
  countPill: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.72)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  countPillText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  lockedPlaceholder: {
    width: "100%",
    height: 115,
    borderRadius: 12,
    backgroundColor: "#27272a",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  lockIcon: { fontSize: 26 },
  collectName: { color: "#fff", fontWeight: "bold", fontSize: 15, textAlign: "center" },
  collectMeta: { color: "#34d399", fontSize: 11, marginTop: 4, fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.82)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  modalCard: {
    backgroundColor: "#18181b",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "#27272a",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  modalSub: { color: "#9ca3af", fontSize: 12, marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#27272a",
    justifyContent: "center",
    alignItems: "center",
  },
  closeBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  emptyAlbumBox: { alignItems: "center", paddingVertical: 26 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { color: "#fff", fontWeight: "bold", fontSize: 15, textAlign: "center" },
  modalMainImg: { width: "100%", height: 270, borderRadius: 16, marginBottom: 10 },
  photoTime: { color: "#9ca3af", fontSize: 12, marginBottom: 12 },
  downloadBtn: {
    backgroundColor: "#2563eb",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  downloadBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  thumbRow: { marginTop: 14, gap: 8 },
  thumbWrap: { borderRadius: 10, borderWidth: 2, borderColor: "transparent", overflow: "hidden" },
  thumbActive: { borderColor: "#10b981" },
  thumbImg: { width: 54, height: 54 },
});