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
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { verifyImageWithText } from "./services/aiVerify";
import { COLLECTIONS } from "./data/collections";
import { GEO_34_COLLECTIONS } from "./data/geo34";

const STORAGE_KEY = "@fengo_geo34_v1";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [tab, setTab] = useState("camera"); // "camera" | "collection"
  const [subTab, setSubTab] = useState("geo"); // "geo" | "objects"
  const [regionFilter, setRegionFilter] = useState("Tất cả");
  const [photo, setPhoto] = useState(null);
  const [userText, setUserText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [unlockedCards, setUnlockedCards] = useState({});
  const [callTimestamps, setCallTimestamps] = useState([]);
  const cameraRef = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) setUnlockedCards(JSON.parse(raw));
    });
  }, []);

  const saveGeoOrObjectCard = async (aiRes, rawInput, photoUri) => {
    const searchStr = `${aiRes.standardName} ${rawInput} ${aiRes.detectedProvince || ""}`.toLowerCase();
    const updated = { ...unlockedCards };
    let primarySaved = null;

    // 1. Khớp collection Địa lý (34 đơn vị)
    const matchedGeo = GEO_34_COLLECTIONS.find(
      (g) =>
        (aiRes.detectedProvince &&
          g.name.toLowerCase().includes(aiRes.detectedProvince.toLowerCase())) ||
        g.keywords.some((kw) => searchStr.includes(kw))
    );

    if (matchedGeo) {
      const geoKey = `geo_${matchedGeo.id}`;
      primarySaved = {
        id: geoKey,
        name: `${matchedGeo.name} — ${matchedGeo.landmark.split("/")[0].trim()}`,
        tierLabel: `Địa lý • ${matchedGeo.region}`,
        xp: matchedGeo.xp,
        photoUri,
        capturedAt: new Date().toLocaleString("vi-VN"),
      };
      updated[geoKey] = primarySaved;
    }

    // 2. Khớp collection Vật thể thường (chưa gộp Food — để riêng collection Food sau)
    const matchedObj = COLLECTIONS.find((item) =>
      item.keywords.some((kw) => searchStr.includes(kw))
    );

    if (matchedObj) {
      const objEntry = {
        id: matchedObj.id,
        name: matchedObj.name,
        tierLabel: matchedObj.tierLabel,
        xp: matchedObj.xp,
        photoUri,
        capturedAt: new Date().toLocaleString("vi-VN"),
      };
      updated[matchedObj.id] = objEntry;
      if (!primarySaved) primarySaved = objEntry;
    }

    // 3. Thẻ tự do nếu chưa khớp mục có sẵn
    if (!primarySaved) {
      const customId = `custom_${Date.now()}`;
      primarySaved = {
        id: customId,
        name: aiRes.standardName,
        tierLabel: "Thẻ Tự Do",
        xp: 15,
        photoUri,
        capturedAt: new Date().toLocaleString("vi-VN"),
      };
      updated[customId] = primarySaved;
    }

    setUnlockedCards(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return primarySaved;
  };

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>FenGo cần quyền mở Camera để săn thẻ thực tế</Text>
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
        quality: 0.4,
      });
      setPhoto(data);
      setResult(null);
    }
  };

  const handleVerify = async () => {
    if (loading) return;
    if (!userText.trim()) {
      Alert.alert("Thiếu thông tin", "Fen phải nhập tên địa điểm hoặc vật thể trước nhé!");
      return;
    }

    const now = Date.now();
    const recentCalls = callTimestamps.filter((t) => now - t < 60000);
    if (recentCalls.length >= 12) {
      Alert.alert("Chậm lại chút fen", "Đang kiểm tra hơi nhanh, đợi vài giây rồi bấm tiếp nhé!");
      return;
    }

    setCallTimestamps([...recentCalls, now]);
    setLoading(true);
    const aiRes = await verifyImageWithText(photo.base64, userText);

    if (aiRes.isMatch) {
      const saved = await saveGeoOrObjectCard(aiRes, userText, photo.uri);
      setResult({ ...aiRes, savedCard: saved });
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

  const totalXP = Object.values(unlockedCards).reduce((sum, c) => sum + (c.xp || 0), 0);
  const unlockedGeoCount = GEO_34_COLLECTIONS.filter(
    (g) => unlockedCards[`geo_${g.id}`]
  ).length;
  const unlockedObjCount = COLLECTIONS.filter((c) => unlockedCards[c.id]).length;

  const filteredGeo =
    regionFilter === "Tất cả"
      ? GEO_34_COLLECTIONS
      : GEO_34_COLLECTIONS.filter((g) => g.region === regionFilter);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.topBar}>
        <Text style={styles.header}>FenGo 📸</Text>
        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>⚡ {totalXP} XP</Text>
        </View>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "camera" && styles.tabActive]}
          onPress={() => setTab("camera")}
        >
          <Text style={styles.tabText}>Săn Thẻ</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === "collection" && styles.tabActive]}
          onPress={() => setTab("collection")}
        >
          <Text style={styles.tabText}>
            Địa Lý ({unlockedGeoCount}/{GEO_34_COLLECTIONS.length})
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
              <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
                <View style={styles.captureInner} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.previewBox}>
              <Image source={{ uri: photo.uri }} style={styles.previewImg} />

              <TextInput
                style={styles.input}
                placeholder="Fen vừa chụp danh thắng/địa điểm nào?"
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
                    <Text style={styles.btnText}>Xác nhận thẻ</Text>
                  </TouchableOpacity>
                </View>
              )}

              {result && (
                <View
                  style={[
                    styles.cardResult,
                    result.isMatch ? styles.cardOk : styles.cardFail,
                  ]}
                >
                  <Text style={styles.cardTitle}>
                    {result.isMatch
                      ? `✅ Mở thẻ: ${result.savedCard?.name} (+${result.savedCard?.xp} XP)`
                      : "❌ Chưa khớp ảnh"}
                  </Text>
                  {result.detectedProvince ? (
                    <Text style={styles.cardGeo}>
                      📍 Khu vực: {result.detectedProvince}
                    </Text>
                  ) : null}
                  <Text style={styles.cardSub}>{result.reason}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={styles.subTabRow}>
            <TouchableOpacity
              style={[styles.subPill, subTab === "geo" && styles.subPillActive]}
              onPress={() => setSubTab("geo")}
            >
              <Text style={styles.subPillText}>
                🗺️ Địa Lý ({unlockedGeoCount}/{GEO_34_COLLECTIONS.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.subPill, subTab === "objects" && styles.subPillActive]}
              onPress={() => setSubTab("objects")}
            >
              <Text style={styles.subPillText}>
                🎒 Vật Thể ({unlockedObjCount}/{COLLECTIONS.length})
              </Text>
            </TouchableOpacity>
          </View>

          {subTab === "geo" && (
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
          )}

          <ScrollView contentContainerStyle={styles.grid}>
            {subTab === "geo"
              ? filteredGeo.map((geo) => {
                  const owned = unlockedCards[`geo_${geo.id}`];
                  return (
                    <View
                      key={geo.id}
                      style={[styles.collectCard, owned ? styles.cardUnlocked : styles.cardLocked]}
                    >
                      {owned ? (
                        <Image source={{ uri: owned.photoUri }} style={styles.collectImg} />
                      ) : (
                        <View style={styles.lockedPlaceholder}>
                          <Text style={styles.lockIcon}>📍</Text>
                        </View>
                      )}
                      <Text style={styles.collectName}>{geo.name}</Text>
                      <Text style={styles.collectSig} numberOfLines={2}>
                        {geo.landmark}
                      </Text>
                      <Text style={styles.collectMeta}>
                        {geo.region} • +{geo.xp} XP
                      </Text>
                    </View>
                  );
                })
              : COLLECTIONS.map((item) => {
                  const owned = unlockedCards[item.id];
                  return (
                    <View
                      key={item.id}
                      style={[styles.collectCard, owned ? styles.cardUnlocked : styles.cardLocked]}
                    >
                      {owned ? (
                        <Image source={{ uri: owned.photoUri }} style={styles.collectImg} />
                      ) : (
                        <View style={styles.lockedPlaceholder}>
                          <Text style={styles.lockIcon}>🔒</Text>
                        </View>
                      )}
                      <Text style={styles.collectName}>{item.name}</Text>
                      <Text style={styles.collectMeta}>
                        {item.tierLabel} • +{item.xp} XP
                      </Text>
                    </View>
                  );
                })}
          </ScrollView>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111", paddingTop: 52 },
  center: { flex: 1, backgroundColor: "#111", justifyContent: "center", alignItems: "center" },
  permText: { color: "#fff", marginBottom: 14, fontSize: 15 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    marginBottom: 12,
  },
  header: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  xpBadge: { backgroundColor: "#064e3b", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  xpText: { color: "#34d399", fontWeight: "bold", fontSize: 14 },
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
  cameraBox: { alignItems: "center", width: "100%", marginTop: 10 },
  camera: { width: 330, height: 330, borderRadius: 28, overflow: "hidden" },
  captureBtn: {
    marginTop: 32,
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
  subTabRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 10,
  },
  subPill: {
    flex: 1,
    backgroundColor: "#1f1f1f",
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  subPillActive: { backgroundColor: "#2563eb" },
  subPillText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  filterRow: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    gap: 8,
  },
  filterChip: {
    backgroundColor: "#222",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    height: 30,
  },
  filterChipActive: { backgroundColor: "#10b981" },
  filterText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  collectCard: {
    width: "48%",
    borderRadius: 18,
    padding: 10,
    marginBottom: 14,
    alignItems: "center",
  },
  cardUnlocked: { backgroundColor: "#1f2937", borderWidth: 1, borderColor: "#10b981" },
  cardLocked: { backgroundColor: "#18181b", opacity: 0.7 },
  collectImg: { width: "100%", height: 115, borderRadius: 12, marginBottom: 8 },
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
  collectName: { color: "#fff", fontWeight: "bold", fontSize: 14, textAlign: "center" },
  collectSig: { color: "#d1d5db", fontSize: 11, textAlign: "center", marginTop: 3 },
  collectMeta: { color: "#9ca3af", fontSize: 11, marginTop: 4 },
});