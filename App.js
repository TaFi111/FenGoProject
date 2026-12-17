import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Modal, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import {
  useFonts as useBalooFonts,
  Baloo2_700Bold,
  Baloo2_800ExtraBold,
} from "@expo-google-fonts/baloo-2";
import {
  useFonts as useNunitoFonts,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";

import { supabase } from "./services/supabase";
import {
  getUserCardsStorageKey,
  getUserFeedStorageKey,
  getUserGeoStorageKey,
  getUserProfileStorageKey,
  logoutAccount,
  mapSupabaseUser,
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithPhone,
  signUpWithEmail,
  signUpWithPhone,
  updateUserAvatar,
  updateUserSpawnProvince,
} from "./services/auth";
import { verifyImageWithText } from "./services/aiVerify";
import { GEO_34_COLLECTIONS, GEO_BADGES } from "./data/geo34";
import {
  fetchCurrentLocationContext,
  getLocationPermissionStatus,
  requestLocationPermission,
} from "./src/services/location";
import { persistPhotoLocally } from "./src/services/photoStorage";
import { matchCaptureToCollections } from "./src/utils/matching";
import { COLORS, TIER_META } from "./src/theme/tokens";
import { FenGoWordmark } from "./src/components/FenGoStickers";
import BottomNavBar from "./src/components/BottomNavBar";
import FriendsModal from "./src/components/FriendsModal";
import { FadeSlideView } from "./src/components/MotionPrimitives";

import WelcomeAuthScreen from "./src/screens/WelcomeAuthScreen";
import EmailAuthScreen from "./src/screens/EmailAuthScreen";
import SpawnSelectScreen from "./src/screens/SpawnSelectScreen";
import PermissionsScreen from "./src/screens/PermissionsScreen";
import CameraScreen from "./src/screens/CameraScreen";
import CaptureReviewScreen from "./src/screens/CaptureReviewScreen";
import CardRevealScreen from "./src/screens/CardRevealScreen";
import CollectionScreen from "./src/screens/CollectionScreen";
import ProfileScreen from "./src/screens/ProfileScreen";

function RootApp() {
  const [balooLoaded, balooError] = useBalooFonts({
    Baloo2_700Bold,
    Baloo2_800ExtraBold,
  });
  const [nunitoLoaded, nunitoError] = useNunitoFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
  });
  const fontsReady = (balooLoaded || balooError) && (nunitoLoaded || nunitoError);

  const [booting, setBooting] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Auth navigation state
  const [authScreen, setAuthScreen] = useState("welcome"); // "welcome" | "email"
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [authLoading, setAuthLoading] = useState(false);

  // Onboarding & Profile state
  const [userProfile, setUserProfile] = useState({
    spawnProvinceId: null,
    onboardingCompleted: false,
    friends: [],
  });
  const [onboardingStep, setOnboardingStep] = useState("spawn"); // "spawn" | "permissions"
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [editingSpawn, setEditingSpawn] = useState(false);

  // Main navigation & collections
  const [activeTab, setActiveTab] = useState("camera"); // "collection" | "camera" | "profile"
  const [geoAlbums, setGeoAlbums] = useState({});
  const [cardCollections, setCardCollections] = useState({});
  const [activityFeed, setActivityFeed] = useState([]);
  const [friendsVisible, setFriendsVisible] = useState(false);

  // Permissions & Location
  const [cameraPerm, requestCameraPerm] = useCameraPermissions();
  const [mediaPerm, requestMediaPerm] = MediaLibrary.usePermissions();
  const [locationCtx, setLocationCtx] = useState(null);

  // Capture & Verification flow
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [revealedCard, setRevealedCard] = useState(null);
  const [callTimestamps, setCallTimestamps] = useState([]);

  const refreshLocation = useCallback(async () => {
    const ctx = await fetchCurrentLocationContext();
    if (ctx) {
      setLocationCtx(ctx);
    }
    return ctx;
  }, []);

  // Boot Supabase session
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

  // Load user-scoped AsyncStorage data when currentUser changes
  useEffect(() => {
    if (!currentUser) {
      setGeoAlbums({});
      setCardCollections({});
      setActivityFeed([]);
      setUserProfile({
        spawnProvinceId: null,
        onboardingCompleted: false,
        friends: [],
      });
      setProfileLoaded(false);
      setCapturedPhoto(null);
      setRevealedCard(null);
      setVerifyError("");
      setActiveTab("camera");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [rawGeo, rawCards, rawProfile, rawFeed] = await Promise.all([
          AsyncStorage.getItem(getUserGeoStorageKey(currentUser.id)),
          AsyncStorage.getItem(getUserCardsStorageKey(currentUser.id)),
          AsyncStorage.getItem(getUserProfileStorageKey(currentUser.id)),
          AsyncStorage.getItem(getUserFeedStorageKey(currentUser.id)),
        ]);

        if (cancelled) return;

        const parsedGeo = rawGeo ? JSON.parse(rawGeo) : {};
        const parsedCards = rawCards ? JSON.parse(rawCards) : {};
        const parsedProfile = rawProfile ? JSON.parse(rawProfile) : {};
        const parsedFeed = rawFeed ? JSON.parse(rawFeed) : [];

        const spawnId =
          parsedProfile.spawnProvinceId || currentUser.spawnProvinceId || null;
        const done = Boolean(parsedProfile.onboardingCompleted);

        setGeoAlbums(parsedGeo);
        setCardCollections(parsedCards);
        setActivityFeed(parsedFeed);
        setUserProfile({
          spawnProvinceId: spawnId,
          onboardingCompleted: done,
          friends: parsedProfile.friends || [],
        });
        setOnboardingStep(spawnId ? "permissions" : "spawn");
        setProfileLoaded(true);

        const locPerm = await getLocationPermissionStatus();
        if (locPerm?.granted) {
          refreshLocation();
        }
      } catch (err) {
        console.log("Load user storage error:", err);
        setProfileLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUser, refreshLocation]);

  const persistUserProfile = async (nextProfile) => {
    setUserProfile(nextProfile);
    if (currentUser) {
      await AsyncStorage.setItem(
        getUserProfileStorageKey(currentUser.id),
        JSON.stringify(nextProfile)
      );
    }
  };

  // Auth handlers
  const handleSubmitEmailAuth = async ({
    mode,
    authMethod = "email",
    email,
    phone,
    password,
    displayName,
  }) => {
    setAuthLoading(true);
    try {
      if (mode === "register") {
        const user =
          authMethod === "phone"
            ? await signUpWithPhone(phone, password, displayName)
            : await signUpWithEmail(email, password, displayName);
        if (!user) {
          Alert.alert(
            "Kiểm tra hộp thư",
            "Vui lòng xác nhận email trước khi đăng nhập."
          );
          setAuthMode("login");
        }
      } else {
        if (authMethod === "phone") {
          await signInWithPhone(phone, password);
        } else {
          await signInWithEmail(email, password);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAccount();
      setCurrentUser(null);
      setAuthScreen("welcome");
      setActiveTab("camera");
    } catch {
      Alert.alert("Lỗi", "Không thể đăng xuất lúc này.");
    }
  };

  // Onboarding handlers
  const handleConfirmSpawn = async (provinceId) => {
    const next = { ...userProfile, spawnProvinceId: provinceId };
    await persistUserProfile(next);

    try {
      const updated = await updateUserSpawnProvince(provinceId);
      setCurrentUser(updated);
    } catch {
      // Offline fallback: AsyncStorage already persisted
    }

    if (editingSpawn) {
      setEditingSpawn(false);
      return;
    }
    setOnboardingStep("permissions");
  };

  const handleFinishPermissions = async (requestSystem = true) => {
    if (requestSystem) {
      await requestCameraPerm();
      const locRes = await requestLocationPermission();
      if (locRes?.granted) {
        refreshLocation();
      }
    }
    await persistUserProfile({
      ...userProfile,
      onboardingCompleted: true,
    });
  };

  // Avatar change
  const handleChangeAvatar = async () => {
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
      const durableUri = await persistPhotoLocally(res.assets[0].uri, "avatar");
      const updatedUser = await updateUserAvatar(durableUri);
      setCurrentUser(updatedUser);
      Alert.alert("Đã cập nhật Avatar", "Ảnh đại diện mới đã được lưu.");
    } catch (err) {
      Alert.alert("Lỗi cập nhật", err?.message || "Không thể đổi avatar lúc này.");
    }
  };

  // Friends handler
  const handleAddFriend = async (codeOrName) => {
    const newFriend = {
      id: `fen_${Date.now()}`,
      name: codeOrName,
      spawn: "Việt Nam",
      xp: 0,
      provinces: 1,
      lastCatch: "Mới tham gia hội Fen",
      tier: "easy",
      time: "Vừa xong",
    };
    const nextProfile = {
      ...userProfile,
      friends: [newFriend, ...(userProfile.friends || [])],
    };
    await persistUserProfile(nextProfile);
  };

  // Core Capture + AI Verification + Collection Persistence
  const handleVerifyCapture = async (rawInput) => {
    if (verifyLoading || !capturedPhoto) return;
    const cleanInput = (rawInput || "").trim();
    if (!cleanInput) {
      setVerifyError("Nhập tên món hoặc cảnh vừa chụp trước khi bắt thẻ nhé!");
      return;
    }

    const now = Date.now();
    const recentCalls = callTimestamps.filter((t) => now - t < 60000);
    if (recentCalls.length >= 12) {
      setVerifyError("Đang kiểm tra hơi nhanh, đợi vài giây rồi thử lại nhé!");
      return;
    }

    setCallTimestamps([...recentCalls, now]);
    setVerifyLoading(true);
    setVerifyError("");

    try {
      const activeLoc = locationCtx || (await refreshLocation());
      const gpsInfo = activeLoc
        ? { latitude: activeLoc.latitude, longitude: activeLoc.longitude }
        : null;

      const aiRes = await verifyImageWithText(
        capturedPhoto.base64,
        cleanInput,
        gpsInfo
      );

      if (!aiRes.isMatch) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setVerifyError(
          aiRes.reason ||
            `Ảnh chưa khớp với '${cleanInput}' — thử chụp lại hoặc sửa mô tả nhé`
        );
        return;
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const durableUri = await persistPhotoLocally(capturedPhoto.uri, "card");
      const capturedAt = new Date().toLocaleString("vi-VN");
      const { matchedGeo, matchedCard, resolvedTier } = matchCaptureToCollections(
        aiRes,
        cleanInput,
        activeLoc?.provinceId || userProfile.spawnProvinceId
      );

      let geoDeltaXp = 0;
      let cardDeltaXp = 0;
      let isFirstProvinceUnlock = false;
      let newlyUnlockedBadge = null;

      const nextGeoAlbums = { ...geoAlbums };
      if (matchedGeo) {
        const existingAlb = nextGeoAlbums[matchedGeo.id];
        isFirstProvinceUnlock =
          !existingAlb || (existingAlb.photos?.length || 0) === 0;
        geoDeltaXp = isFirstProvinceUnlock
          ? matchedGeo.xp
          : matchedCard
          ? 0
          : 15;

        const geoPhotoItem = {
          id: `geo_${Date.now()}`,
          uri: durableUri,
          caption: aiRes.standardName || cleanInput,
          capturedAt,
        };

        nextGeoAlbums[matchedGeo.id] = {
          provinceId: matchedGeo.id,
          provinceName: matchedGeo.name,
          region: matchedGeo.region,
          totalXpEarned: (existingAlb?.totalXpEarned || 0) + geoDeltaXp,
          photos: [geoPhotoItem, ...(existingAlb?.photos || [])],
        };

        const unlockedTotal = Object.keys(nextGeoAlbums).filter(
          (id) => (nextGeoAlbums[id]?.photos?.length || 0) > 0
        ).length;
        if (isFirstProvinceUnlock) {
          newlyUnlockedBadge =
            GEO_BADGES.find((b) => b.target === unlockedTotal) || null;
        }

        setGeoAlbums(nextGeoAlbums);
        await AsyncStorage.setItem(
          getUserGeoStorageKey(currentUser.id),
          JSON.stringify(nextGeoAlbums)
        );
      }

      const nextCards = { ...cardCollections };
      if (matchedCard) {
        const existingCard = nextCards[matchedCard.id];
        const isFirstCard =
          !existingCard || (existingCard.photos?.length || 0) === 0;
        const tierInfo = TIER_META[matchedCard.tier] || TIER_META.easy;
        cardDeltaXp = isFirstCard
          ? matchedCard.xp || tierInfo.defaultXp
          : 10;

        const cardPhotoItem = {
          id: `card_${Date.now()}`,
          uri: durableUri,
          caption: aiRes.standardName || cleanInput,
          capturedAt,
          provinceId: matchedGeo?.id || activeLoc?.provinceId || null,
        };

        nextCards[matchedCard.id] = {
          id: matchedCard.id,
          name: matchedCard.name,
          icon: matchedCard.icon || "✨",
          tier: matchedCard.tier || resolvedTier,
          xp: matchedCard.xp || tierInfo.defaultXp,
          totalXpEarned: (existingCard?.totalXpEarned || 0) + cardDeltaXp,
          photos: [cardPhotoItem, ...(existingCard?.photos || [])],
        };

        setCardCollections(nextCards);
        await AsyncStorage.setItem(
          getUserCardsStorageKey(currentUser.id),
          JSON.stringify(nextCards)
        );
      }

      const totalEarned = geoDeltaXp + cardDeltaXp;
      const cardTitle =
        matchedCard?.name || aiRes.standardName || matchedGeo?.name || cleanInput;

      const feedEntry = {
        id: `feed_${Date.now()}`,
        title: cardTitle,
        tier: resolvedTier,
        xp: totalEarned,
        time: "Vừa xong",
      };
      const nextFeed = [feedEntry, ...activityFeed].slice(0, 20);
      setActivityFeed(nextFeed);
      await AsyncStorage.setItem(
        getUserFeedStorageKey(currentUser.id),
        JSON.stringify(nextFeed)
      );

      setCapturedPhoto(null);
      setRevealedCard({
        title: cardTitle,
        photoUri: durableUri,
        tier: resolvedTier,
        earnedXP: totalEarned,
        provinceName: matchedGeo?.name || null,
        isFirstProvinceUnlock,
      });

      if (newlyUnlockedBadge) {
        Alert.alert(
          `Mở khóa thành tựu: ${newlyUnlockedBadge.title}`,
          `${currentUser.name} đã đạt mốc ${newlyUnlockedBadge.subtitle}.`
        );
      }
    } finally {
      setVerifyLoading(false);
    }
  };

  // Computed global stats
  const unlockedProvincesCount = useMemo(
    () =>
      GEO_34_COLLECTIONS.filter(
        (g) => (geoAlbums[g.id]?.photos?.length || 0) > 0
      ).length,
    [geoAlbums]
  );

  const totalCardsCount = useMemo(() => {
    const geoCount = Object.values(geoAlbums).reduce(
      (sum, a) => sum + (a?.photos?.length || 0),
      0
    );
    const cardCount = Object.values(cardCollections).reduce(
      (sum, c) => sum + (c?.photos?.length || 0),
      0
    );
    return Math.max(geoCount, cardCount);
  }, [geoAlbums, cardCollections]);

  const totalXP = useMemo(() => {
    const geoXp = Object.values(geoAlbums).reduce(
      (sum, a) => sum + (a?.totalXpEarned || 0),
      0
    );
    const cardXp = Object.values(cardCollections).reduce(
      (sum, c) => sum + (c?.totalXpEarned || 0),
      0
    );
    return geoXp + cardXp;
  }, [geoAlbums, cardCollections]);

  const spawnProvinceName = useMemo(() => {
    const found = GEO_34_COLLECTIONS.find(
      (g) => g.id === userProfile.spawnProvinceId
    );
    return found?.name || null;
  }, [userProfile.spawnProvinceId]);

  const isLightStatus =
    (!currentUser && authScreen === "email") ||
    (currentUser &&
      profileLoaded &&
      !userProfile.onboardingCompleted &&
      onboardingStep === "permissions");

  let content = null;

  if (!fontsReady || booting || (currentUser && !profileLoaded)) {
    content = (
      <View style={styles.bootCenter}>
        <FenGoWordmark size={42} outlined />
        <ActivityIndicator
          size="large"
          color={COLORS.terracotta}
          style={{ marginTop: 18 }}
        />
      </View>
    );
  } else if (!currentUser) {
    content =
      authScreen === "welcome" ? (
        <WelcomeAuthScreen
          onEmailLogin={() => {
            setAuthMode("login");
            setAuthScreen("email");
          }}
          onEmailRegister={() => {
            setAuthMode("register");
            setAuthScreen("email");
          }}
        />
      ) : (
        <EmailAuthScreen
          mode={authMode}
          onChangeMode={setAuthMode}
          onBack={() => setAuthScreen("welcome")}
          onSubmitAuth={handleSubmitEmailAuth}
          onForgotPassword={sendPasswordResetEmail}
          loading={authLoading}
        />
      );
  } else if (!userProfile.onboardingCompleted) {
    content =
      onboardingStep === "spawn" ? (
        <SpawnSelectScreen
          initialProvinceId={userProfile.spawnProvinceId || "danang"}
          currentLocationProvinceId={locationCtx?.provinceId || null}
          onConfirm={handleConfirmSpawn}
        />
      ) : (
        <PermissionsScreen
          onRequestAllPermissions={() => handleFinishPermissions(true)}
          onSkip={() => handleFinishPermissions(false)}
        />
      );
  } else if (revealedCard) {
    content = (
      <CardRevealScreen
        revealedCard={revealedCard}
        totalXP={totalXP}
        mediaPerm={mediaPerm}
        requestMediaPerm={requestMediaPerm}
        onOpenCollection={() => {
          setRevealedCard(null);
          setActiveTab("collection");
        }}
        onDone={() => setRevealedCard(null)}
      />
    );
  } else if (capturedPhoto) {
    content = (
      <CaptureReviewScreen
        photoUri={capturedPhoto.uri}
        loading={verifyLoading}
        errorMessage={verifyError}
        onClearError={() => setVerifyError("")}
        onVerify={handleVerifyCapture}
        onRetake={() => {
          setCapturedPhoto(null);
          setVerifyError("");
        }}
      />
    );
  } else {
    content = (
      <View style={styles.mainShell}>
        <FadeSlideView
          key={activeTab}
          distance={10}
          duration={240}
          style={styles.screenBody}
        >
          {activeTab === "camera" && (
            <CameraScreen
              permission={cameraPerm}
              onRequestPermission={requestCameraPerm}
              locationLabel={
                locationCtx?.label ||
                (spawnProvinceName ? `${spawnProvinceName} (Spawn)` : null)
              }
              onRefreshLocation={async () => {
                const perm = await requestLocationPermission();
                if (perm?.granted) {
                  await refreshLocation();
                }
              }}
              onOpenFriends={() => setFriendsVisible(true)}
              onPhotoCaptured={(pic) => {
                setVerifyError("");
                setCapturedPhoto(pic);
              }}
            />
          )}

          {activeTab === "collection" && (
            <CollectionScreen
              geoAlbums={geoAlbums}
              cardCollections={cardCollections}
              spawnProvinceId={userProfile.spawnProvinceId}
              currentLocationProvinceId={locationCtx?.provinceId || null}
              totalXP={totalXP}
              mediaPerm={mediaPerm}
              requestMediaPerm={requestMediaPerm}
              onGoToCamera={() => setActiveTab("camera")}
            />
          )}

          {activeTab === "profile" && (
            <ProfileScreen
              currentUser={currentUser}
              geoAlbums={geoAlbums}
              cardCollections={cardCollections}
              spawnProvinceId={userProfile.spawnProvinceId}
              currentLocationProvinceId={locationCtx?.provinceId || null}
              totalXP={totalXP}
              unlockedProvincesCount={unlockedProvincesCount}
              totalCardsCount={totalCardsCount}
              onChangeAvatar={handleChangeAvatar}
              onEditSpawn={() => setEditingSpawn(true)}
              onOpenFriends={() => setFriendsVisible(true)}
              onLogout={handleLogout}
            />
          )}
        </FadeSlideView>

        <BottomNavBar activeTab={activeTab} onChangeTab={setActiveTab} />

        <FriendsModal
          visible={friendsVisible}
          currentUser={currentUser}
          totalXP={totalXP}
          unlockedProvincesCount={unlockedProvincesCount}
          friends={userProfile.friends || []}
          activityFeed={activityFeed}
          onAddFriend={handleAddFriend}
          onClose={() => setFriendsVisible(false)}
        />

        <Modal
          visible={editingSpawn}
          animationType="slide"
          onRequestClose={() => setEditingSpawn(false)}
        >
          <SpawnSelectScreen
            isEditMode
            initialProvinceId={userProfile.spawnProvinceId || "danang"}
            currentLocationProvinceId={locationCtx?.provinceId || null}
            onConfirm={handleConfirmSpawn}
            onCancel={() => setEditingSpawn(false)}
          />
        </Modal>
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isLightStatus ? "dark" : "light"} />
      {content}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <RootApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bootCenter: {
    flex: 1,
    backgroundColor: COLORS.espresso,
    justifyContent: "center",
    alignItems: "center",
  },
  mainShell: {
    flex: 1,
    backgroundColor: COLORS.espresso,
  },
  screenBody: {
    flex: 1,
  },
});
