import axios from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// =================================================================
// 🌙 THEME & CONSTANTS (DARK MODE)
// =================================================================

const COLORS = {
  primary: "#4ADE80", // Xanh lá nổi bật (Neon Green/Emerald)
  secondary: "#1E3A8A", // Xanh đậm làm điểm nhấn (Deep Blue)
  background: "#121212", // Nền tối chính
  card: "#1F1F1F", // Nền Card/Nội dung tối hơn
  text: "#E5E5E5", // Text sáng (trắng nhạt)
  subText: "#A3A3A3", // Text phụ/mờ
  border: "#3F3F46", // Màu viền nhẹ
  success: "#4ADE80",
};

const teamMembers = [
  { id: "1", name: "Nguyễn Trọng Tín", mssv: "0308231161" },
  { id: "2", name: "Nguyễn Thành Danh", mssv: "0308231095" },
  { id: "3", name: "Phạm Gia Hiếu", mssv: "0308231115" },
  { id: "4", name: "Hồ Tiến Đạt", mssv: "0308231101" },
  { id: "5", name: "Hồ Công Toàn", mssv: "0308231162" },
];

// =================================================================
// 🖼️ COMPONENTS
// =================================================================

// ==== TAB ITEM (CHIP STYLE) ====
const TabItem = ({ title, onPress, isSelected }: any) => (
  <TouchableOpacity
    style={[tabStyles.item, isSelected && tabStyles.itemActive]}
    onPress={onPress}
  >
    <Text style={[tabStyles.text, isSelected && tabStyles.textActive]}>
      {title}
    </Text>
  </TouchableOpacity>
);

// ==== TEAM CARD (Dark Style) ====
const TeamCard = ({ item, index }: any) => (
  <View style={teamStyles.card}>
    <View style={teamStyles.avatarCircle}>
      <Text style={teamStyles.avatarText}>{index + 1}</Text>
    </View>
    <View style={{ flex: 1 }}>
      <Text style={teamStyles.name}>{item.name}</Text>
      <Text style={teamStyles.mssv}>MSSV: {item.mssv}</Text>
    </View>
  </View>
);

const TeamContent = () => (
  <View>
    <Text style={teamStyles.title}>Danh sách thành viên </Text>
    <FlatList
      data={teamMembers}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => (
        <TeamCard item={item} index={index} />
      )}
      scrollEnabled={false}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
    />
  </View>
);

// ==== SEARCH CONTENT (Dark Style) ====
const SearchContent = ({ keyword, setKeyword, handleSearch, isLoading }: any) => (
  <View>
    <View style={searchStyles.heroCard}>
      
      <View style={searchStyles.searchRow}>
        <TextInput
          style={searchStyles.input}
          placeholder="Tên phim muốn tìm"
          placeholderTextColor={COLORS.subText}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSearch}
          editable={!isLoading}
        />
        <TouchableOpacity
          style={searchStyles.searchBtn}
          onPress={handleSearch}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.card} />
          ) : (
            <Text style={searchStyles.searchBtnText}>Tìm</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

// =================================================================
// 🏠 MAIN SCREEN
// =================================================================

export default function IndexScreen() {
  const [keyword, setKeyword] = useState("");
  const [activeTab, setActiveTab] = useState("search");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSearch = async () => {
    if (!keyword.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập tên phim!");
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    try {
      const response = await axios.get(
        `http://www.omdbapi.com/?apikey=6a248c5f&s=${encodeURIComponent(
          keyword.trim()
        )}`
      );

      if (response.data.Response === "True") {
        router.push({
          pathname: "/home",
          params: { movies: JSON.stringify(response.data.Search) },
        });
      } else {
        Alert.alert("Không tìm thấy phim", response.data.Error);
      }
    } catch (error) {
      Alert.alert("Lỗi", "Không thể kết nối API hoặc có lỗi xảy ra!");
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (activeTab === "search") {
      return (
        <SearchContent
          keyword={keyword}
          setKeyword={setKeyword}
          handleSearch={handleSearch}
          isLoading={isLoading}
        />
      );
    }

    if (activeTab === "team") return <TeamContent />;

    return null;
  };

  return (
    <View style={mainStyles.container}>
      {/* HEADER */}
      <View style={mainStyles.header}>
        <Text style={mainStyles.appTitle}>Movie Apps</Text>
        <Text style={mainStyles.headerSubTitle}>Nền tảng tìm kiếm mọi loại phim</Text>
      </View>

      {/* TABS */}
      <View style={mainStyles.tabBarContainer}>
        <TabItem
          title=" Tìm kiếm phim"
          onPress={() => setActiveTab("search")}
          isSelected={activeTab === "search"}
        />
        <TabItem
          title=" Nhóm làm dự án"
          onPress={() => setActiveTab("team")}
          isSelected={activeTab === "team"}
        />
      </View>

      {/* CONTENT */}
      <ScrollView contentContainerStyle={mainStyles.content}>
        {renderContent()}
      </ScrollView>
    </View>
  );
}

// =================================================================
// ⚙️ STYLES
// =================================================================

// ==== MAIN STYLES (Chung cho màn hình) ====
const mainStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 55,
    paddingBottom: 25,
    backgroundColor: COLORS.card,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 10,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.primary, // Tựa đề nổi bật
    marginBottom: 4,
  },
  headerSubTitle: {
    fontSize: 14,
    color: COLORS.subText,
    fontWeight: "500",
  },
  tabBarContainer: {
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
});

// ==== TAB STYLES (Thanh điều hướng) ====
const tabStyles = StyleSheet.create({
  item: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 5,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  text: {
    color: COLORS.text,
    fontWeight: "600",
    fontSize: 14,
  },
  textActive: {
    color: COLORS.background, // Text màu tối trên nền xanh lá sáng
    fontWeight: "700",
  },
});

// ==== SEARCH STYLES (Nội dung tìm kiếm) ====
const searchStyles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 30,
    elevation: 5,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 6,
  },
  heroSubTitle: {
    fontSize: 14,
    color: COLORS.subText,
    marginBottom: 20,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
  },
  searchBtn: {
    marginLeft: 10,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 70, // Đảm bảo độ rộng nút
  },
  searchBtnText: {
    color: COLORS.background,
    fontWeight: "bold",
    fontSize: 16,
  },
});

// ==== TEAM STYLES (Nội dung nhóm) ====
const teamStyles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
    alignSelf: "flex-start",
    paddingBottom: 5,
  },
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  avatarText: {
    color: COLORS.text,
    fontWeight: "bold",
    fontSize: 16,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },
  mssv: {
    fontSize: 13,
    color: COLORS.subText,
    marginTop: 2,
  },
});