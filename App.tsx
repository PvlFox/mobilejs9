// App.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

type Article = {
  title: string;
  description: string;
  url: string;
  urlToImage?: string;
  publishedAt: string;
  content?: string;
  author?: string;
  source?: { name?: string };
};

const categories = ['technology', 'sports', 'business', 'science', 'health'];

export default function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    try {
      let url = `https://saurav.tech/NewsAPI/top-headlines/category/${category || 'general'}/in.json`;
      const res = await fetch(url);
      const data = await res.json();
      let filteredArticles: Article[] = data.articles || [];

      if (query) {
        filteredArticles = filteredArticles.filter((a: Article) =>
          a.title.toLowerCase().includes(query.toLowerCase())
        );
      }

      setArticles(filteredArticles);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [category]);

  const renderItem = ({ item }: { item: Article }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => Linking.openURL(item.url)}
    >
      {item.urlToImage && (
        <Image source={{ uri: item.urlToImage }} style={styles.image} />
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.date}>
          {item.publishedAt ? new Date(item.publishedAt).toLocaleString() : ''}
        </Text>
        <Text numberOfLines={3} style={styles.description}>
          {item.description}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        placeholder="Поиск новостей..."
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={fetchNews}
        style={styles.search}
      />

      <View style={styles.categories}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryBtn,
              category === cat && styles.activeCategory,
            ]}
            onPress={() => setCategory(cat === category ? null : cat)}
          >
            <Text style={[styles.categoryText, category === cat && { color: '#fff' }]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#000" />
      ) : (
        <FlatList
          data={articles}
          renderItem={renderItem}
          keyExtractor={(item, idx) => idx.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 10, paddingTop: 60},
  search: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  categories: { flexDirection: 'row', marginBottom: 10, flexWrap: 'wrap' },
  categoryBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 5,
    marginBottom: 5,
  },
  activeCategory: { backgroundColor: '#007bff', borderColor: '#007bff' },
  categoryText: { color: '#000' },
  card: {
    flexDirection: 'row',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: { width: 100, height: 100 },
  title: { fontWeight: 'bold', fontSize: 16, marginBottom: 2 },
  date: { fontSize: 12, color: '#666', marginBottom: 2 },
  description: { fontSize: 14 },
});
