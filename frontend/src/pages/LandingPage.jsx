import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Search, 
  BarChart3, 
  Workflow, 
  ArrowRight, 
  Sparkles,
  Target,
  Zap,
  Database,
  Brain,
  GitBranch,
  Shield
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: BookOpen,
      title: "Standards Library",
      description: "Comprehensive collection of PM standards including PMBOK, PRINCE2, ISO 21500, and ISO 21502 with intelligent search capabilities.",
      gradient: "from-blue-500 to-cyan-500",
      route: "/library"
    },
    {
      icon: Search,
      title: "Smart Search",
      description: "Advanced semantic and keyword search across all standards with AI-powered relevance ranking and contextual results.",
      gradient: "from-purple-500 to-pink-500",
      route: "/library"
    },
    {
      icon: GitBranch,
      title: "Standards Comparison",
      description: "Intelligent comparison engine that identifies similarities and differences between different project management standards.",
      gradient: "from-green-500 to-emerald-500",
      route: "/comparison"
    },
    {
      icon: Workflow,
      title: "Process Generator",
      description: "Dynamic process generation tailored to your specific project scenarios using knowledge from multiple PM standards.",
      gradient: "from-orange-500 to-red-500",
      route: "/process"
    },
    {
      icon: BarChart3,
      title: "Insights & Analytics",
      description: "Comprehensive insights into standard coverage, topic distribution, and knowledge gaps across different frameworks.",
      gradient: "from-indigo-500 to-purple-500",
      route: "/insights"
    },
    {
      icon: Database,
      title: "Rich Knowledge Base",
      description: "530+ topics with 1,239 subtopics extracted from authoritative PM standards, fully searchable and interconnected.",
      gradient: "from-teal-500 to-blue-500",
      route: "/library"
    }
  ];

  const stats = [
    { number: "530+", label: "Topics Covered", icon: Target },
    { number: "1,239", label: "Subtopics", icon: Brain },
    { number: "4", label: "PM Standards", icon: Shield },
    { number: "100K+", label: "Knowledge Points", icon: Zap },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(102, 126, 234, 0.3) 0%, transparent 50%)`
          }}
          transition={{ duration: 0.3 }}
        />
        
        {/* Floating Elements */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-20"
            animate={{
              y: [0, -100, 0],
              x: [0, 50, 0],
            }}
            transition={{
              duration: 6 + i,
              repeat: Infinity,
              delay: i * 0.5,
            }}
            style={{
              left: `${10 + i * 15}%`,
              top: `${20 + i * 10}%`,
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <motion.nav 
        className="relative z-10 p-6"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          {/* Logo and Gradient Text (matches Navbar) */}
          <div className="flex items-center space-x-3 group cursor-pointer select-none">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">
              PM Knowledge Hub
            </span>
          </div>
          <motion.button
            onClick={() => navigate('/library')}
            className="btn-primary hover-cursor"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started
            <ArrowRight className="w-5 h-5 ml-2" />
          </motion.button>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <motion.section 
        className="relative z-10 px-6 pt-20 pb-32"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-8"
          >
            <h1 className="section-title mb-6">
              The Ultimate Project Management
              <span className="block mt-2">Knowledge Platform</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
              Unlock the power of comprehensive project management standards with intelligent search, 
              comparison tools, and dynamic process generation - all in one beautiful platform.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <motion.button
              onClick={() => navigate('/library')}
              className="btn-primary text-lg px-8 py-4 hover-cursor"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-6 h-6 mr-3" />
              Explore Standards
            </motion.button>
            
            <motion.button
              onClick={() => navigate('/process')}
              className="btn-secondary text-lg px-8 py-4 hover-cursor"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Generate Process
              <ArrowRight className="w-6 h-6 ml-3" />
            </motion.button>
          </motion.div>
        </div>
      </motion.section>

      {/* Stats Section */}
      <motion.section 
        className="relative z-10 px-6 py-16"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="card text-center hover-cursor"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <stat.icon className="w-8 h-8 mx-auto mb-4 text-purple-600" />
                <div className="text-3xl font-bold gradient-text mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        className="relative z-10 px-6 py-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover everything you need to master project management standards and streamline your workflow.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="card-gradient hover-cursor group"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, rotateX: 5 }}
                onClick={() => navigate(feature.route)}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-xl font-bold mb-4 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed mb-6">{feature.description}</p>
                
                <div className="flex items-center text-purple-600 font-medium group-hover:text-purple-700 transition-colors">
                  Learn More
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section 
        className="relative z-10 px-6 py-20"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        <div className="max-w-4xl mx-auto text-center">
          <motion.div 
            className="card-gradient p-12"
            whileHover={{ scale: 1.02 }}
          >
            <h2 className="text-4xl font-bold mb-6 gradient-text">
              Transform your PM Knowledge
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Join the future of project management with our comprehensive knowledge platform.
            </p>
            
            <motion.button
              onClick={() => navigate('/library')}
              className="btn-primary text-xl px-10 py-5 hover-cursor"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start Exploring Now
              <Sparkles className="w-6 h-6 ml-3" />
            </motion.button>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
};

export default LandingPage;