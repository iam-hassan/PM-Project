import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { standardsAPI, searchAPI } from '../api';
import { Search, BookOpen, ChevronRight, Loader, Sparkles, Bookmark, X, Clock, Download, Star, Eye, Hash } from 'lucide-react';

const StandardsLibrary = () => {
  const { book } = useParams();
  const [standards, setStandards] = useState([]);
  const [selectedStandard, setSelectedStandard] = useState(book || null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [useAI, setUseAI] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const [readingHistory, setReadingHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [viewedTopics, setViewedTopics] = useState(new Set());

  useEffect(() => {
    loadStandards();
    loadBookmarksFromDatabase();
    loadReadingHistoryFromDatabase();
  }, []);

  useEffect(() => {
    if (selectedStandard) {
      loadTopics(selectedStandard, currentPage);
    }
  }, [selectedStandard, currentPage]);

  const loadStandards = async () => {
    try {
      const response = await standardsAPI.getAll();
      setStandards(response.data.standards);
    } catch (error) {
      toast.error('Failed to load standards');
      console.error(error);
    }
  };

  const loadTopics = async (standardName, page = 1) => {
    setLoading(true);
    try {
      const response = await standardsAPI.getByBook(standardName, page, 20);
      setTopics(response.data.topics || []);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to load content');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const standardsToSearch = selectedStandard ? [selectedStandard] : [];
      const response = await searchAPI.search(searchQuery, standardsToSearch, useAI, 20, 0);
      setSearchResults(response.data.results);
      toast.success(`Found ${response.data.total} results`);
    } catch (error) {
      toast.error('Search failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    if (selectedStandard) {
      loadTopics(selectedStandard, 1);
    }
  };

  const getStandardColor = (standard) => {
    const colors = {
      'PMBOK': 'bg-blue-500',
      'PRINCE2': 'bg-purple-500',
      'ISO21500': 'bg-green-500',
      'ISO21502': 'bg-amber-500',
    };
    return colors[standard] || 'bg-gray-500';
  };

  const getStandardBadge = (standard) => {
    const badges = {
      'PMBOK': 'badge-pmbok',
      'PRINCE2': 'badge-prince2',
      'ISO21500': 'badge-iso21500',
      'ISO21502': 'badge-iso21502',
    };
    return badges[standard] || 'badge';
  };

  // Database storage functions
  const saveBookmarkToDatabase = async (bookmark) => {
    try {
      const response = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookmark),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to save bookmark:', error);
      throw error;
    }
  };

  const loadBookmarksFromDatabase = async () => {
    try {
      const response = await fetch('/api/bookmarks');
      const data = await response.json();
      setBookmarks(data.bookmarks || []);
    } catch (error) {
      console.error('Failed to load bookmarks:', error);
    }
  };

  const saveReadingHistoryToDatabase = async (historyItem) => {
    try {
      const response = await fetch('/api/reading-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(historyItem),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to save reading history:', error);
      throw error;
    }
  };

  const loadReadingHistoryFromDatabase = async () => {
    try {
      const response = await fetch('/api/reading-history');
      const data = await response.json();
      setReadingHistory(data.history || []);
      
      // Update viewed topics set
      const viewedIds = data.history?.map(item => item.topicId) || [];
      setViewedTopics(new Set(viewedIds));
    } catch (error) {
      console.error('Failed to load reading history:', error);
    }
  };

  // Bookmarking functionality with database storage
  const addBookmark = async (topic) => {
    const bookmark = {
      title: topic.title || topic.chunk_text?.substring(0, 100) || 'Untitled Topic',
      standard: selectedStandard,
      section: topic.section || 'Unknown Section',
      content: topic.chunk_text,
      timestamp: new Date().toISOString(),
      topicId: topic.id
    };

    // Check if already bookmarked
    const exists = bookmarks.find(b => b.topicId === topic.id);
    if (exists) {
      toast.info('Already bookmarked');
      return;
    }

    try {
      // Save to database
      const savedBookmark = await saveBookmarkToDatabase(bookmark);
      
      // Update local state
      setBookmarks(prev => [savedBookmark, ...prev]);
      toast.success('Bookmark added');
    } catch (error) {
      toast.error('Failed to save bookmark');
    }
  };

  const removeBookmark = async (bookmarkId) => {
    try {
      // Delete from database
      await fetch(`/api/bookmarks/${bookmarkId}`, {
        method: 'DELETE',
      });
      
      // Update local state
      setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
      toast.success('Bookmark removed');
    } catch (error) {
      toast.error('Failed to remove bookmark');
    }
  };

  const addToFavorites = (standardName) => {
    setFavorites(prev => {
      if (prev.includes(standardName)) {
        toast.info('Already in favorites');
        return prev;
      }
      toast.success('Added to favorites');
      return [...prev, standardName];
    });
  };

  const removeFromFavorites = (standardName) => {
    setFavorites(prev => prev.filter(f => f !== standardName));
    toast.success('Removed from favorites');
  };

  const addToReadingHistory = async (topic) => {
    const historyItem = {
      title: topic.title || topic.chunk_text?.substring(0, 100) || 'Untitled Topic',
      standard: selectedStandard,
      timestamp: new Date().toISOString(),
      topicId: topic.id
    };
    
    try {
      // Save to database
      const savedHistoryItem = await saveReadingHistoryToDatabase(historyItem);
      
      // Update local state
      setReadingHistory(prev => {
        // Remove if already exists and add to front
        const filtered = prev.filter(item => item.topicId !== topic.id);
        return [savedHistoryItem, ...filtered.slice(0, 19)]; // Keep last 20
      });

      // Mark as viewed
      setViewedTopics(prev => new Set([...prev, topic.id]));
      toast.success('Added to reading history');
    } catch (error) {
      toast.error('Failed to save to reading history');
    }
  };

  const exportBookmarks = async () => {
    try {
      // Get latest data from database
      const [bookmarksResponse, historyResponse] = await Promise.all([
        fetch('/api/bookmarks'),
        fetch('/api/reading-history')
      ]);
      
      const bookmarksData = await bookmarksResponse.json();
      const historyData = await historyResponse.json();
      
      const exportData = {
        bookmarks: bookmarksData.bookmarks || [],
        readingHistory: historyData.history || [],
        favorites,
        exportDate: new Date().toISOString(),
        totalBookmarks: (bookmarksData.bookmarks || []).length,
        totalHistoryItems: (historyData.history || []).length
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pm-standards-data-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast.success('Data exported successfully');
    } catch (error) {
      toast.error('Export failed');
      console.error('Export error:', error);
    }
  };

  const displayTopics = searchResults || topics;

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <motion.h1 
            className="section-title mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Standards Library
          </motion.h1>
          <motion.p 
            className="text-2xl text-gray-700 max-w-3xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            Explore and search through comprehensive project management standards with intelligent discovery
          </motion.p>
        </motion.div>

        {/* Enhanced Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="card-gradient mb-10 p-8"
        >
          <form onSubmit={handleSearch} className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative group">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 group-hover:text-purple-600 transition-colors" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search across all project management standards..."
                  className="input-field pl-14 pr-4 py-4 text-lg bg-white/50 hover:bg-white/70 focus:bg-white/80 transition-all duration-300 hover-cursor"
                />
                <motion.div 
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-600/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  initial={false}
                />
              </div>
              
              <div className="flex gap-3">
                <motion.button
                  type="submit"
                  disabled={loading}
                  className="btn-primary min-w-[140px] hover-cursor text-lg py-4 px-8"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <Loader className="w-5 h-5 animate-spin mr-2" />
                      Searching...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <Search className="w-5 h-5 mr-2" />
                      Search
                    </div>
                  )}
                </motion.button>
                
                {searchResults && (
                  <motion.button
                    type="button"
                    onClick={clearSearch}
                    className="btn-secondary hover-cursor py-4 px-6"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Clear
                  </motion.button>
                )}
              </div>
            </div>
            
            <motion.div 
              className="flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <label className="flex items-center space-x-3 cursor-pointer group hover-cursor">
                <input
                  type="checkbox"
                  id="useAI"
                  checked={useAI}
                  onChange={(e) => setUseAI(e.target.checked)}
                  className="w-5 h-5 rounded-lg border-2 border-purple-300 text-purple-600 focus:ring-purple-500 focus:ring-2 transition-all"
                />
                <div className="flex items-center space-x-2 text-gray-700 group-hover:text-purple-700 transition-colors">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">AI-Powered Semantic Search</span>
                </div>
              </label>
            </motion.div>
          </form>
        </motion.div>

        {/* Bookmarks & Reading Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Bookmarks Panel */}
          <div className="card-gradient p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold gradient-text flex items-center">
                <Bookmark className="w-5 h-5 mr-2" />
                Bookmarks ({bookmarks.length})
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={exportBookmarks}
                  className="text-gray-500 hover:text-blue-600 transition-colors"
                  title="Export bookmarks"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setBookmarks([])}
                  className="text-gray-500 hover:text-red-600 transition-colors"
                  title="Clear all bookmarks"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {bookmarks.length === 0 ? (
                <p className="text-gray-500 text-center py-4 text-sm">No bookmarks yet. Click bookmark icons to save content.</p>
              ) : (
                bookmarks.slice(0, 5).map((bookmark) => (
                  <div key={bookmark.id} className="p-3 bg-white/60 rounded-lg border hover:bg-white/80 transition-colors">
                    <div className="flex items-start justify-between mb-1">
                      <h5 className="font-semibold text-gray-900 text-sm leading-tight">{bookmark.title}</h5>
                      <button
                        onClick={() => removeBookmark(bookmark.id)}
                        className="text-red-400 hover:text-red-600 transition-colors ml-2"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`badge text-xs ${getStandardBadge(bookmark.standard)}`}>
                        {bookmark.standard}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(bookmark.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Reading History */}
          <div className="card-gradient p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold gradient-text flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                Reading History
              </h3>
              <button
                onClick={() => setReadingHistory([])}
                className="text-gray-500 hover:text-red-600 transition-colors"
                title="Clear history"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {readingHistory.length === 0 ? (
                <p className="text-gray-500 text-center py-4 text-sm">No reading history yet.</p>
              ) : (
                readingHistory.slice(0, 5).map((item) => (
                  <div key={item.id} className="p-3 bg-white/60 rounded-lg border">
                    <h5 className="font-semibold text-gray-900 text-sm leading-tight mb-1">{item.title}</h5>
                    <div className="flex items-center justify-between">
                      <span className={`badge text-xs ${getStandardBadge(item.standard)}`}>
                        {item.standard}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Favorites & Quick Stats */}
          <div className="card-gradient p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold gradient-text flex items-center">
                <Star className="w-5 h-5 mr-2" />
                Quick Stats
              </h3>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-white/60 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{bookmarks.length}</div>
                  <div className="text-xs text-gray-600">Bookmarks</div>
                </div>
                <div className="text-center p-3 bg-white/60 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{viewedTopics.size}</div>
                  <div className="text-xs text-gray-600">Topics Read</div>
                </div>
                <div className="text-center p-3 bg-white/60 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{favorites.length}</div>
                  <div className="text-xs text-gray-600">Favorites</div>
                </div>
                <div className="text-center p-3 bg-white/60 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{readingHistory.length}</div>
                  <div className="text-xs text-gray-600">History Items</div>
                </div>
              </div>

              {/* Favorite Standards */}
              <div>
                <h5 className="font-semibold text-gray-700 text-sm mb-2">Favorite Standards</h5>
                <div className="flex flex-wrap gap-1">
                  {standards.map((standard) => (
                    <button
                      key={standard.name}
                      onClick={() => {
                        if (favorites.includes(standard.name)) {
                          removeFromFavorites(standard.name);
                        } else {
                          addToFavorites(standard.name);
                        }
                      }}
                      className={`text-xs px-2 py-1 rounded-full transition-all hover-cursor ${
                        favorites.includes(standard.name)
                          ? 'bg-yellow-400 text-yellow-900'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {favorites.includes(standard.name) ? '★' : '☆'} {standard.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Enhanced Standards Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="lg:col-span-1"
          >
            <div className="card-gradient sticky top-28 p-6">
              <motion.h3 
                className="text-xl font-bold mb-6 flex items-center gradient-text"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <BookOpen className="w-6 h-6 mr-3 text-purple-600" />
                PM Standards
              </motion.h3>
              
              <div className="space-y-4">
                {standards.map((standard, index) => (
                  <motion.button
                    key={standard.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 + index * 0.1 }}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedStandard(standard.name);
                      setCurrentPage(1);
                      setSearchResults(null);
                    }}
                    className={`w-full text-left p-5 rounded-2xl transition-all duration-300 hover-cursor group relative overflow-hidden ${
                      selectedStandard === standard.name
                        ? 'bg-white/60 border-2 border-purple-400 shadow-lg shadow-purple-200'
                        : 'bg-white/30 hover:bg-white/50 border-2 border-white/30 hover:border-white/50'
                    }`}
                  >
                    {/* Background Gradient Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-bold text-gray-900 text-lg mb-1">{standard.name}</div>
                        <div className="text-sm text-gray-600 mb-2">
                          {standard.total_chunks} topics available
                        </div>
                        <div className="flex items-center text-xs text-purple-600">
                          <Sparkles className="w-3 h-3 mr-1" />
                          <span>Full-text searchable</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center space-y-2">
                        <div className={`w-4 h-4 rounded-full ${getStandardColor(standard.name)} shadow-lg`} />
                        {selectedStandard === standard.name && (
                          <motion.div
                            className="w-2 h-2 bg-purple-600 rounded-full"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 300 }}
                          />
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
              
              {/* Add helpful stats */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="mt-8 p-4 bg-white/20 rounded-xl border border-white/30"
              >
              </motion.div>
            </div>
          </motion.div>

          {/* Enhanced Content Area */}
          <div className="lg:col-span-3">
            {loading ? (
              <motion.div 
                className="card-gradient text-center py-20"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="relative">
                  <Loader className="w-16 h-16 animate-spin mx-auto mb-6 text-purple-600" />
                  <div className="absolute inset-0 w-16 h-16 mx-auto animate-ping rounded-full bg-purple-600 opacity-20" />
                </div>
                <p className="text-xl text-gray-700 font-medium">Loading amazing content...</p>
                <p className="text-gray-600 mt-2">Preparing your knowledge discovery experience</p>
              </motion.div>
            ) : displayTopics.length > 0 ? (
              <div className="space-y-6">
                {displayTopics.map((topic, index) => (
                  <motion.div
                    key={topic.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      delay: index * 0.08, 
                      duration: 0.6,
                      ease: "easeOut"
                    }}
                    className="group"
                  >
                    <Link to={`/topic/${topic.id}`} className="hover-cursor">
                      <motion.div 
                        className="card-gradient hover:shadow-2xl cursor-pointer relative overflow-hidden p-8"
                        whileHover={{ y: -5, scale: 1.01 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      >
                        {/* Animated Background Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-all duration-500" />
                        
                        {/* Header */}
                        <div className="relative z-10 flex items-start justify-between mb-6">
                          <div className="flex items-center gap-3 flex-wrap">
                            <motion.span 
                              className={`badge ${getStandardBadge(topic.standard)} text-sm`}
                              whileHover={{ scale: 1.05 }}
                            >
                              {topic.standard}
                            </motion.span>
                            {topic.category && (
                              <span className="px-3 py-1 bg-white/50 text-gray-700 text-sm rounded-full border border-white/30">
                                {topic.category}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                addBookmark(topic);
                              }}
                              className={`p-2 rounded-full transition-all hover:scale-110 ${
                                bookmarks.some(b => b.topicId === topic.id)
                                  ? 'bg-yellow-400 text-yellow-900'
                                  : 'bg-white/60 text-gray-600 hover:bg-yellow-400 hover:text-yellow-900'
                              }`}
                              title="Bookmark this topic"
                            >
                              <Bookmark className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                addToReadingHistory(topic);
                              }}
                              className={`p-2 rounded-full transition-all hover:scale-110 ${
                                viewedTopics.has(topic.id)
                                  ? 'bg-green-400 text-green-900'
                                  : 'bg-white/60 text-gray-600 hover:bg-green-400 hover:text-green-900'
                              }`}
                              title="Mark as read"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <div className="text-right">
                              <span className="text-sm text-gray-600 bg-white/40 px-3 py-1 rounded-full">
                                Pages {topic.page_start}-{topic.page_end}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div className="relative z-10">
                          <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-purple-800 transition-colors duration-300">
                            {topic.title}
                          </h3>
                          
                          {topic.description && (
                            <p className="text-gray-700 text-lg mb-4 font-medium leading-relaxed">
                              {topic.description}
                            </p>
                          )}
                          
                          <p className="text-gray-600 leading-relaxed mb-6 text-base">
                            {topic.content.substring(0, 400)}...
                          </p>
                          
                          {topic.subtopics && topic.subtopics.length > 0 && (
                            <motion.div 
                              className="flex items-center gap-3 text-purple-700 mb-6 bg-purple-50/50 px-4 py-2 rounded-xl border border-purple-200/50"
                              whileHover={{ scale: 1.02 }}
                            >
                              <Sparkles className="w-5 h-5" />
                              <span className="font-medium">{topic.subtopics.length} detailed subtopics available</span>
                            </motion.div>
                          )}
                          
                          <motion.div 
                            className="flex items-center justify-between"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: index * 0.08 + 0.3 }}
                          >
                            <div className="flex items-center text-purple-600 font-semibold text-lg group-hover:text-purple-700 transition-colors">
                              Explore Topic
                              <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                            
                            <div className="flex items-center space-x-2 text-gray-500">
                              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
                              <span className="text-sm">Ready to explore</span>
                            </div>
                          </motion.div>
                        </div>
                        
                        {/* Hover Effects */}
                        <motion.div
                          className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-400/10 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                          initial={false}
                        />
                      </motion.div>
                    </Link>
                  </motion.div>
                ))}

                {/* Enhanced Pagination */}
                {pagination && !searchResults && (
                  <motion.div 
                    className="flex justify-center items-center space-x-6 mt-12"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <motion.button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed hover-cursor px-6 py-3"
                      whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                      whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                    >
                      Previous
                    </motion.button>
                    
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-700 font-medium text-lg">
                        Page {currentPage} of {pagination.total_pages}
                      </span>
                    </div>
                    
                    <motion.button
                      onClick={() => setCurrentPage(prev => Math.min(pagination.total_pages, prev + 1))}
                      disabled={currentPage === pagination.total_pages}
                      className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed hover-cursor px-6 py-3"
                      whileHover={{ scale: currentPage === pagination.total_pages ? 1 : 1.05 }}
                      whileTap={{ scale: currentPage === pagination.total_pages ? 1 : 0.95 }}
                    >
                      Next
                    </motion.button>
                  </motion.div>
                )}
              </div>
            ) : (
              <motion.div 
                className="card-gradient text-center py-20"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <BookOpen className="w-20 h-20 mx-auto mb-6 text-purple-400" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {selectedStandard
                    ? 'No content found'
                    : 'Ready to Explore Knowledge'}
                </h3>
                <p className="text-xl text-gray-600 max-w-md mx-auto">
                  {selectedStandard
                    ? 'Try adjusting your search criteria or browse other standards'
                    : 'Select a project management standard to begin your learning journey'}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandardsLibrary;
