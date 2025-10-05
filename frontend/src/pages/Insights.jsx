import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { insightsAPI, searchAPI } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { 
  Lightbulb, 
  Loader, 
  TrendingUp, 
  BookOpen, 
  FileText, 
  Users, 
  Target, 
  Zap, 
  Shield, 
  GitCompare, 
  ExternalLink,
  Search,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Bookmark,
  Eye,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Info,
  Star,
  TrendingDown,
  Hash,
  Clock,
  Link,
  Download,
  Share2,
  Settings,
  Layers,
  Globe,
  Map,
  Compass,
  Database,
  Brain,
  Network,
  Radar as RadarIcon,
  X
} from 'lucide-react';

const Insights = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState(null);
  const [coverage, setCoverage] = useState(null);
  const [similarities, setSimilarities] = useState([]);
  const [differences, setDifferences] = useState([]);
  const [uniquePoints, setUniquePoints] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStandards, setSelectedStandards] = useState(['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502']);
  const [topicTrends, setTopicTrends] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [bookmarkedTopics, setBookmarkedTopics] = useState([]);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [crossReferences, setCrossReferences] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState([]);
  const [topicNetwork, setTopicNetwork] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [aiInsights, setAiInsights] = useState([]);

  useEffect(() => {
    loadInsights();
    loadComparativeAnalysis();
    loadAdvancedAnalytics();
    loadUserEngagementData();
  }, []);

  // Live search functionality
  useEffect(() => {
    if (searchQuery.length >= 3) {
      performLiveSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, selectedStandards]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const [statsRes, coverageRes] = await Promise.all([
        insightsAPI.getStatistics(),
        insightsAPI.getCoverage()
      ]);
      setStatistics(statsRes.data.insights);
      setCoverage(coverageRes.data);
      
      // Generate mock topic trends data
      setTopicTrends([
        { topic: 'Risk Management', PMBOK: 95, PRINCE2: 88, ISO21500: 72, ISO21502: 81 },
        { topic: 'Stakeholder Engagement', PMBOK: 87, PRINCE2: 78, ISO21500: 91, ISO21502: 69 },
        { topic: 'Quality Management', PMBOK: 92, PRINCE2: 65, ISO21500: 88, ISO21502: 94 },
        { topic: 'Communication', PMBOK: 78, PRINCE2: 95, ISO21500: 73, ISO21502: 86 },
        { topic: 'Change Management', PMBOK: 71, PRINCE2: 92, ISO21500: 67, ISO21502: 74 },
        { topic: 'Project Planning', PMBOK: 98, PRINCE2: 89, ISO21500: 85, ISO21502: 82 }
      ]);
      
    } catch (error) {
      toast.error('Failed to load insights');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadComparativeAnalysis = async () => {
    try {
      // Enhanced comparative analysis with more detail
      setSimilarities([
        {
          id: 1,
          topic: 'Project Life Cycle Management',
          description: 'All standards emphasize iterative project lifecycle management with defined phases',
          standards: ['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502'],
          coverage: 95,
          confidence: 0.98,
          examples: ['Initiation phase', 'Planning activities', 'Execution monitoring', 'Closure procedures'],
          deepLinks: { PMBOK: 'section-3.1', PRINCE2: 'theme-1', ISO21500: 'clause-4.1' },
          relatedTopics: ['Process Groups', 'Project Phases', 'Governance']
        },
        {
          id: 2,
          topic: 'Risk Management Framework',
          description: 'Systematic approach to identifying, analyzing, and responding to project risks',
          standards: ['PMBOK', 'PRINCE2', 'ISO21500'],
          coverage: 88,
          confidence: 0.94,
          examples: ['Risk identification', 'Risk assessment', 'Risk response strategies', 'Risk monitoring'],
          deepLinks: { PMBOK: 'knowledge-area-11', PRINCE2: 'theme-6', ISO21500: 'subject-group-3' },
          relatedTopics: ['Uncertainty Management', 'Issue Management', 'Quality Control']
        },
        {
          id: 3,
          topic: 'Stakeholder Engagement',
          description: 'Consistent emphasis on identifying and managing stakeholder relationships',
          standards: ['PMBOK', 'ISO21500', 'ISO21502'],
          coverage: 82,
          confidence: 0.91,
          examples: ['Stakeholder analysis', 'Communication planning', 'Engagement strategies'],
          deepLinks: { PMBOK: 'knowledge-area-13', ISO21500: 'subject-group-5', ISO21502: 'practice-4' },
          relatedTopics: ['Communication Management', 'Change Management', 'Team Building']
        }
      ]);

      setDifferences([
        {
          id: 1,
          topic: 'Governance Structure',
          standards: {
            PMBOK: { 
              approach: 'Emphasizes project manager authority and decision-making',
              strength: 'Clear accountability',
              limitation: 'May lack business oversight'
            },
            PRINCE2: { 
              approach: 'Focuses on business case and project board governance',
              strength: 'Strong business alignment',
              limitation: 'Can be bureaucratic'
            },
            ISO21500: { 
              approach: 'Balanced approach between PM and organizational governance',
              strength: 'Flexible framework',
              limitation: 'Less prescriptive'
            },
            ISO21502: { 
              approach: 'Strong emphasis on portfolio-level governance integration',
              strength: 'Strategic alignment',
              limitation: 'Complex implementation'
            }
          },
          impact: 'High',
          recommendation: 'Choose based on organizational maturity and complexity'
        },
        {
          id: 2,
          topic: 'Process Terminology & Structure',
          standards: {
            PMBOK: { 
              approach: 'Uses "Process Groups" and "Knowledge Areas"',
              strength: 'Comprehensive coverage',
              limitation: 'Can be overwhelming'
            },
            PRINCE2: { 
              approach: 'Employs "Processes" and "Themes" framework',
              strength: 'Practical structure',
              limitation: 'UK-centric approach'
            },
            ISO21500: { 
              approach: 'Utilizes "Subject Groups" and "Processes"',
              strength: 'International standard',
              limitation: 'Less detailed'
            },
            ISO21502: { 
              approach: 'Focuses on "Practices" and "Competencies"',
              strength: 'Portfolio integration',
              limitation: 'Limited project detail'
            }
          },
          impact: 'Medium',
          recommendation: 'Consider team familiarity and organizational context'
        }
      ]);

      setUniquePoints([
        {
          id: 1,
          standard: 'PMBOK',
          feature: 'Earned Value Management (EVM)',
          description: 'Comprehensive framework for measuring project performance and progress using cost and schedule metrics',
          benefit: 'Provides quantitative analysis of project health with predictive capabilities',
          topics: 15,
          complexity: 'High',
          applicability: 'Large projects with defined budgets',
          examples: ['Cost Performance Index', 'Schedule Performance Index', 'Estimate at Completion']
        },
        {
          id: 2,
          standard: 'PRINCE2',
          feature: 'Business Case Management',
          description: 'Continuous business justification throughout project lifecycle with regular reviews',
          benefit: 'Ensures project alignment with business objectives and value delivery',
          topics: 8,
          complexity: 'Medium',
          applicability: 'Business-driven projects',
          examples: ['Business Case Development', 'Benefits Review Plan', 'Post-Project Review']
        },
        {
          id: 3,
          standard: 'ISO21500',
          feature: 'Stakeholder Value Framework',
          description: 'Systematic approach to delivering value to all stakeholders with balanced consideration',
          benefit: 'Enhanced stakeholder satisfaction and project success rates',
          topics: 12,
          complexity: 'Medium',
          applicability: 'Multi-stakeholder environments',
          examples: ['Value Proposition Design', 'Stakeholder Value Mapping', 'Benefit Realization']
        },
        {
          id: 4,
          standard: 'ISO21502',
          feature: 'Portfolio Integration Framework',
          description: 'Strong linkage between projects and organizational strategy with portfolio-level optimization',
          benefit: 'Enhanced strategic alignment and resource optimization across projects',
          topics: 10,
          complexity: 'High',
          applicability: 'Organizations with multiple projects',
          examples: ['Strategic Alignment Matrix', 'Resource Optimization', 'Portfolio Benefits Management']
        }
      ]);

    } catch (error) {
      console.error('Failed to load comparative analysis:', error);
      toast.error('Failed to load comparative analysis');
    }
  };

  const loadAdvancedAnalytics = async () => {
    try {
      // Cross-reference network data
      setCrossReferences([
        { from: 'Risk Management', to: 'Quality Management', strength: 85, type: 'process' },
        { from: 'Stakeholder Engagement', to: 'Communication Management', strength: 92, type: 'knowledge' },
        { from: 'Project Planning', to: 'Resource Management', strength: 78, type: 'dependency' },
        { from: 'Change Management', to: 'Configuration Management', strength: 71, type: 'practice' }
      ]);

      // Performance metrics
      setPerformanceMetrics([
        { metric: 'Search Accuracy', value: 94.5, target: 95, trend: 'up' },
        { metric: 'Cross-Reference Links', value: 1247, target: 1200, trend: 'up' },
        { metric: 'Content Freshness', value: 98.2, target: 98, trend: 'stable' },
        { metric: 'User Satisfaction', value: 4.7, target: 4.5, trend: 'up' }
      ]);

      // Popular searches and trends
      setPopularSearches([
        { query: 'risk management', count: 1247, growth: 15.3 },
        { query: 'stakeholder engagement', count: 892, growth: 8.7 },
        { query: 'project planning', count: 756, growth: 22.1 },
        { query: 'quality assurance', count: 634, growth: -3.2 },
        { query: 'communication plan', count: 521, growth: 12.8 }
      ]);

      // AI-generated insights
      setAiInsights([
        {
          id: 1,
          type: 'trend',
          title: 'Emerging Focus on Digital Transformation',
          description: 'Analysis shows 34% increase in searches related to digital project management practices',
          confidence: 0.89,
          impact: 'High',
          recommendation: 'Consider updating content to include more digital PM practices'
        },
        {
          id: 2,
          type: 'gap',
          title: 'Integration Opportunities',
          description: 'ISO21502 and PRINCE2 show strong complementary patterns in governance areas',
          confidence: 0.92,
          impact: 'Medium',
          recommendation: 'Develop integrated governance guidance combining both standards'
        },
        {
          id: 3,
          type: 'optimization',
          title: 'Search Result Enhancement',
          description: 'Users frequently refine searches for "agile project management" concepts',
          confidence: 0.87,
          impact: 'Medium',
          recommendation: 'Improve agile-related content tagging and cross-references'
        }
      ]);

    } catch (error) {
      console.error('Failed to load advanced analytics:', error);
    }
  };

  const loadUserEngagementData = async () => {
    try {
      // Recent analyses (mock user engagement data)
      setRecentAnalyses([
        { id: 1, topic: 'Risk Management Comparison', user: 'System Analysis', timestamp: Date.now() - 3600000 },
        { id: 2, topic: 'PRINCE2 vs PMBOK Governance', user: 'Deep Learning', timestamp: Date.now() - 7200000 },
        { id: 3, topic: 'Stakeholder Engagement Patterns', user: 'Pattern Analysis', timestamp: Date.now() - 10800000 }
      ]);

      // Bookmarked topics (mock data)
      setBookmarkedTopics([
        { id: 1, topic: 'Earned Value Management', standard: 'PMBOK', category: 'Cost Management' },
        { id: 2, topic: 'Business Case', standard: 'PRINCE2', category: 'Business Justification' },
        { id: 3, topic: 'Stakeholder Register', standard: 'PMBOK', category: 'Stakeholder Management' }
      ]);

    } catch (error) {
      console.error('Failed to load user engagement data:', error);
    }
  };

  const performLiveSearch = async () => {
    try {
      // Simulate API call with mock data
      const mockResults = [
        {
          id: 1,
          title: 'Risk Management Process',
          content: 'Systematic approach to project risk identification and mitigation...',
          standard: 'PMBOK',
          relevance: 0.95,
          section: 'Knowledge Area 11'
        },
        {
          id: 2,
          title: 'Risk Theme in PRINCE2',
          content: 'PRINCE2 approach to managing uncertainty and risk throughout project...',
          standard: 'PRINCE2',
          relevance: 0.91,
          section: 'Theme 6'
        },
        {
          id: 3,
          title: 'ISO21500 Risk Management',
          content: 'International standard perspective on project risk management...',
          standard: 'ISO21500',
          relevance: 0.87,
          section: 'Subject Group 3'
        }
      ].filter(result => 
        selectedStandards.includes(result.standard) &&
        result.title.toLowerCase().includes(searchQuery.toLowerCase())
      );

      setSearchResults(mockResults);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  // Enhanced search within specific standard
  const searchWithinStandard = async (standard, query) => {
    try {
      // Mock detailed search within a specific standard
      const standardSearchResults = {
        PMBOK: [
          { section: '11.1 Plan Risk Management', content: 'Process of defining how to conduct risk management...', page: 395 },
          { section: '11.2 Identify Risks', content: 'Process of identifying individual project risks...', page: 409 },
          { section: '11.3 Perform Qualitative Risk Analysis', content: 'Process of prioritizing individual project risks...', page: 423 }
        ],
        PRINCE2: [
          { section: 'Risk Theme Overview', content: 'Identifies approaches to manage uncertainty...', page: 156 },
          { section: 'Risk Management Procedure', content: 'Systematic application of management policies...', page: 164 },
          { section: 'Risk Register', content: 'Repository for all risks identified...', page: 172 }
        ],
        ISO21500: [
          { section: '4.3.38 Manage Project Risk', content: 'Process group for managing project risks...', page: 42 },
          { section: 'A.38 Risk Management', content: 'Guidelines for project risk management...', page: 68 }
        ],
        ISO21502: [
          { section: '5.2.4 Risk and Issue Management', content: 'Systematic approach to managing risks...', page: 28 },
          { section: '6.4 Risk Management Practice', content: 'Core practice for identifying and managing risks...', page: 45 }
        ]
      };

      return standardSearchResults[standard] || [];
    } catch (error) {
      console.error('Standard search failed:', error);
      return [];
    }
  };

  // Bookmarking functionality
  const addBookmark = (item) => {
    const bookmark = {
      id: Date.now(),
      title: item.title || item.topic,
      standard: item.standard,
      section: item.section,
      content: item.content || item.description,
      timestamp: new Date().toISOString(),
      type: item.type || 'search'
    };

    setBookmarks(prev => {
      const exists = prev.find(b => b.title === bookmark.title && b.standard === bookmark.standard);
      if (exists) {
        toast.info('Already bookmarked');
        return prev;
      }
      toast.success('Bookmark added');
      return [bookmark, ...prev];
    });
  };

  const removeBookmark = (bookmarkId) => {
    setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
    toast.success('Bookmark removed');
  };

  // Navigation history
  const addToHistory = (page, details) => {
    const historyItem = {
      id: Date.now(),
      page,
      details,
      timestamp: new Date().toISOString()
    };
    
    setNavigationHistory(prev => [historyItem, ...prev.slice(0, 9)]); // Keep last 10
  };

  // Advanced search with filters
  const performAdvancedSearch = async (query, filters = {}) => {
    try {
      const { standard, category, complexity, dateRange } = filters;
      
      // Add to recent searches
      setRecentSearches(prev => {
        const newSearch = { query, timestamp: Date.now(), filters };
        const filtered = prev.filter(s => s.query !== query);
        return [newSearch, ...filtered.slice(0, 4)]; // Keep last 5
      });

      // Mock advanced search with filters
      let results = searchResults;
      
      if (standard && standard !== 'all') {
        results = results.filter(r => r.standard === standard);
      }
      
      // Add to navigation history
      addToHistory('search', { query, filters, resultCount: results.length });
      
      return results;
    } catch (error) {
      console.error('Advanced search failed:', error);
      toast.error('Search failed');
      return [];
    }
  };

  const COLORS = ['#3b82f6', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'];

  const standardColors = {
    'PMBOK': '#3b82f6',
    'PRINCE2': '#a855f7',
    'ISO21500': '#22c55e',
    'ISO21502': '#f59e0b',
  };

  // Advanced API Functions
  const navigateToTopic = (topicId) => {
    navigate(`/topic/${topicId}`);
  };

  const handleDeepLink = (standard, topic, section) => {
    // Enhanced deep linking with section navigation
    const deepLinkUrl = `/library/${standard}`;
    navigate(deepLinkUrl, { 
      state: { 
        searchTopic: topic,
        section: section,
        highlightMode: true,
        source: 'insights-dashboard'
      } 
    });
    
    // Track deep link usage
    trackDeepLinkUsage(standard, topic, section);
  };

  const trackDeepLinkUsage = (standard, topic, section) => {
    // Analytics tracking for deep link usage
    console.log(`Deep link used: ${standard} -> ${topic} -> ${section}`);
    // This would send analytics data to backend
  };

  const bookmarkTopic = async (topicId, standard, category) => {
    try {
      const newBookmark = {
        id: Date.now(),
        topic: topicId,
        standard,
        category,
        timestamp: Date.now()
      };
      setBookmarkedTopics(prev => [...prev, newBookmark]);
      toast.success('Topic bookmarked successfully');
    } catch (error) {
      toast.error('Failed to bookmark topic');
    }
  };

  const exportAnalysis = (type, data) => {
    try {
      const exportData = {
        type,
        data,
        timestamp: new Date().toISOString(),
        standards: selectedStandards,
        searchQuery: searchQuery || 'All Topics'
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pm-insights-${type}-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast.success(`${type} analysis exported successfully`);
    } catch (error) {
      toast.error('Export failed');
    }
  };

  const shareAnalysis = async (analysisType, data) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `PM Standards ${analysisType} Analysis`,
          text: `Comprehensive ${analysisType.toLowerCase()} analysis across project management standards`,
          url: window.location.href
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Analysis link copied to clipboard');
      }
    } catch (error) {
      toast.error('Sharing failed');
    }
  };

  const generateComparisonMatrix = (topics) => {
    // Advanced comparison matrix generation
    const matrix = {};
    selectedStandards.forEach(std1 => {
      matrix[std1] = {};
      selectedStandards.forEach(std2 => {
        if (std1 !== std2) {
          const similarity = calculateSimilarity(std1, std2, topics);
          matrix[std1][std2] = similarity;
        }
      });
    });
    return matrix;
  };

  const calculateSimilarity = (std1, std2, topics) => {
    // Mock similarity calculation - would use real algorithm
    const commonTopics = topics.filter(topic => 
      topic.standards.includes(std1) && topic.standards.includes(std2)
    );
    return Math.round((commonTopics.length / Math.max(topics.length, 1)) * 100);
  };

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        </div>
        <div className="text-center relative z-10">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="mb-6"
          >
            <Loader className="w-16 h-16 mx-auto text-blue-600" />
          </motion.div>
          <h3 className="text-2xl font-bold gradient-text mb-2">Generating Deep Insights</h3>
          <p className="text-gray-600 text-lg">Analyzing cross-standard patterns and relationships...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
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
            Comprehensive Insights Dashboard
          </motion.h1>
          <motion.p 
            className="text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            Deep analytical insights across project management standards - similarities, differences, unique features, and strategic recommendations
          </motion.p>
        </motion.div>

        {/* Main Charts & Analytics Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8"
        >
          {/* Content Distribution Chart */}
          {statistics && (
            <motion.div className="card" whileHover={{ y: -3 }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold gradient-text flex items-center">
                  <BarChart3 className="w-6 h-6 mr-3" />
                  Content Distribution Analysis
                </h3>
                <button
                  onClick={() => exportAnalysis('content-distribution', statistics.by_standard)}
                  className="text-gray-500 hover:text-blue-600 transition-colors"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={Object.values(statistics.by_standard)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="total_chunks" fill="#3b82f6" name="Topics" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Content Volume Pie Chart */}
          {statistics && (
            <motion.div className="card" whileHover={{ y: -3 }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold gradient-text flex items-center">
                  <PieChartIcon className="w-6 h-6 mr-3" />
                  Content Volume Distribution
                </h3>
                <button
                  onClick={() => shareAnalysis('content-volume', statistics.by_standard)}
                  className="text-gray-500 hover:text-blue-600 transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={Object.values(statistics.by_standard)}
                    dataKey="total_words"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {Object.values(statistics.by_standard).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => value.toLocaleString()}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </motion.div>

        {/* Topic Trends Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold gradient-text flex items-center">
              <RadarIcon className="w-6 h-6 mr-3" />
              Topic Coverage Across Standards
            </h3>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm">
                <Filter className="w-4 h-4 mr-1" />
                Filter Topics
              </button>
              <button
                onClick={() => exportAnalysis('topic-trends', topicTrends)}
                className="btn-primary text-sm"
              >
                <Download className="w-4 h-4 mr-1" />
                Export
              </button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={topicTrends}>
              <PolarGrid />
              <PolarAngleAxis dataKey="topic" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar
                name="PMBOK"
                dataKey="PMBOK"
                stroke={standardColors.PMBOK}
                fill={standardColors.PMBOK}
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Radar
                name="PRINCE2"
                dataKey="PRINCE2"
                stroke={standardColors.PRINCE2}
                fill={standardColors.PRINCE2}
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Radar
                name="ISO21500"
                dataKey="ISO21500"
                stroke={standardColors.ISO21500}
                fill={standardColors.ISO21500}
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Radar
                name="ISO21502"
                dataKey="ISO21502"
                stroke={standardColors.ISO21502}
                fill={standardColors.ISO21502}
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255,255,255,0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }}
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Real-time Performance Dashboard */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div 
              className="card-gradient group hover-cursor" 
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => navigate('/library')}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <BookOpen className="w-7 h-7 text-white" />
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <div className="text-4xl font-bold gradient-text mb-2">
                {statistics.overall.total_standards}
              </div>
              <div className="text-gray-700 font-semibold">PM Standards</div>
              <div className="text-sm text-gray-500 mt-1 flex items-center">
                <CheckCircle className="w-3 h-3 mr-1" />
                Click to browse library
              </div>
            </motion.div>

            <motion.div 
              className="card-gradient group hover-cursor" 
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <Activity className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-4xl font-bold gradient-text mb-2">
                {statistics.overall.total_chunks.toLocaleString()}
              </div>
              <div className="text-gray-700 font-semibold">Knowledge Topics</div>
              <div className="text-sm text-gray-500 mt-1 flex items-center">
                <Network className="w-3 h-3 mr-1" />
                Searchable & cross-linked
              </div>
            </motion.div>

            <motion.div 
              className="card-gradient group hover-cursor" 
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-4xl font-bold gradient-text mb-2">
                {similarities.length + differences.length + uniquePoints.length}
              </div>
              <div className="text-gray-700 font-semibold">Analysis Points</div>
              <div className="text-sm text-gray-500 mt-1 flex items-center">
                <Brain className="w-3 h-3 mr-1" />
                AI-generated insights
              </div>
            </motion.div>

            <motion.div 
              className="card-gradient group hover-cursor" 
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-4xl font-bold gradient-text mb-2">
                100%
              </div>
              <div className="text-gray-700 font-semibold">Coverage</div>
              <div className="text-sm text-gray-500 mt-1 flex items-center">
                <Globe className="w-3 h-3 mr-1" />
                All standards included
              </div>
            </motion.div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Topics per Standard */}
          {statistics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card"
            >
              <h3 className="text-xl font-bold mb-4">Content Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={Object.values(statistics.by_standard)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total_chunks" fill="#3b82f6" name="Topics" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Words per Standard */}
          {statistics && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card"
            >
              <h3 className="text-xl font-bold mb-4">Word Count by Standard</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.values(statistics.by_standard)}
                    dataKey="total_words"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {Object.values(statistics.by_standard).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </div>

        {/* Coverage Analysis */}
        {coverage && coverage.coverage && Object.keys(coverage.coverage).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="card"
          >
            <h3 className="text-xl font-bold mb-4">Category Coverage by Standard</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4">Category</th>
                    {Object.keys(coverage.coverage).map((standard) => (
                      <th key={standard} className="text-center py-3 px-4">{standard}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Get all unique categories across all standards */}
                  {Array.from(new Set(
                    Object.values(coverage.coverage)
                      .flatMap(std => Object.keys(std.coverage_by_category || {}))
                  )).sort().map((category, index) => (
                    <tr key={category} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="py-3 px-4 font-medium">{category}</td>
                      {Object.keys(coverage.coverage).map((standard) => (
                        <td key={standard} className="text-center py-3 px-4">
                          <div className="flex items-center justify-center">
                            {coverage.coverage[standard].coverage_by_category?.[category] ? (
                              <>
                                <div
                                  className="h-2 bg-gray-200 rounded-full overflow-hidden"
                                  style={{ width: '80px' }}
                                >
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${Math.min(100, (coverage.coverage[standard].coverage_by_category[category] / 300) * 100)}%`,
                                      backgroundColor: standardColors[standard]
                                    }}
                                  />
                                </div>
                                <span className="ml-2 text-sm text-gray-600">
                                  {coverage.coverage[standard].coverage_by_category[category]}
                                </span>
                              </>
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Standard Details */}
        {statistics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8"
          >
            {Object.values(statistics.by_standard).map((standard, index) => (
              <div key={standard.name} className="card">
                <div className={`w-12 h-12 rounded-full mb-4 flex items-center justify-center`} style={{ backgroundColor: COLORS[index] }}>
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-lg font-bold mb-3">{standard.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Topics:</span>
                    <span className="font-semibold">{standard.total_chunks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Words:</span>
                    <span className="font-semibold">{standard.total_words.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Topic:</span>
                    <span className="font-semibold">{standard.average_words_per_chunk} words</span>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Insights;
