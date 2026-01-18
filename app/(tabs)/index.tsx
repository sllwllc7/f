import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { storyAPI } from '../api/story';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const data = await storyAPI.getStories();
      setStories(data.stories || []);
    } catch (error) {
      console.error('Load stories error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openStoryViewer = (index: number) => {
    navigation.navigate('StoryViewer', { stories, startIndex: index });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => openStoryViewer(0)}>
          <Text style={styles.logo}>Farghonam</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.profileButton}>
          <Text style={styles.profileText}>
            {user?.name?.charAt(0) || 'U'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stories */}
      {stories.length > 0 && (
        <View style={styles.storiesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {stories.map((story, index) => (
              <TouchableOpacity
                key={story._id}
                style={styles.storyItem}
                onPress={() => openStoryViewer(index)}
              >
                <View style={styles.storyRing}>
                  <Image
                    source={{ uri: story.image }}
                    style={styles.storyImage}
                  />
                </View>
                <Text style={styles.storyTitle} numberOfLines={1}>
                  {story.title || 'Story'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#FFD700' }]}
          onPress={() => navigation.navigate('TaxiBooking')}
        >
          <Text style={styles.actionIcon}>🚖</Text>
          <Text style={styles.actionTitle}>Taxi</Text>
          <Text style={styles.actionSubtitle}>Tez va qulay</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#4CAF50' }]}
          onPress={() => navigation.navigate('Bozor')}
        >
          <Text style={styles.actionIcon}>🛍️</Text>
          <Text style={styles.actionTitle}>Bozor</Text>
          <Text style={styles.actionSubtitle}>Online do'konlar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#2196F3' }]}
          onPress={() => navigation.navigate('DTM')}
        >
          <Text style={styles.actionIcon}>📚</Text>
          <Text style={styles.actionTitle}>DTM</Text>
          <Text style={styles.actionSubtitle}>Test topshirish</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionCard, { backgroundColor: '#FF5722' }]}
          onPress={() => navigation.navigate('Yangiliklar')}
        >
          <Text style={styles.actionIcon}>📰</Text>
          <Text style={styles.actionTitle}>Yangiliklar</Text>
          <Text style={styles.actionSubtitle}>So'nggi xabarlar</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>So'nggi faoliyat</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Hali hech narsa yo'q</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  storiesContainer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    marginBottom: 8,
  },
  storyItem: {
    alignItems: 'center',
    marginLeft: 16,
    width: 80,
  },
  storyRing: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#FFD700',
    padding: 3,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    backgroundColor: '#f0f0f0',
  },
  storyTitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  actionCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    marginHorizontal: 4,
    minHeight: 120,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});