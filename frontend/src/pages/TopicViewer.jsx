import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { standardsAPI } from '../api';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from 'lucide-react';

const TopicViewer = () => {
  const { chunkId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [navigation, setNavigation] = useState(null);
  const [loading, setLoading] = useState(true);
    
  useEffect(() => {
    loadTopic();
  }, [chunkId]);

  const loadTopic = async () => {
    setLoading(true);
    try {
      // Support both old IDs and new topic UUIDs
      const book = chunkId.includes('_') ? chunkId.split('_')[0] : 'PMBOK';
      const response = await standardsAPI.getChunk(book, chunkId);
      setTopic(response.data.chunk);
      setNavigation(response.data.navigation);
    } catch (error) {
      toast.error('Failed to load content');
      console.error(error);
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4 flex items-center justify-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">Content not found</h1>
          <button onClick={() => navigate('/library')} className="btn-primary">
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate('/library')}
            className="flex items-center text-primary-600 hover:text-primary-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Library
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-gradient"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <BookOpen className="w-6 h-6 text-primary-600" />
              <span className={`badge ${getStandardBadge(topic.standard || topic.book)}`}>
                {topic.standard || topic.book}
              </span>
              {topic.category && (
                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                  {topic.category}
                </span>
              )}
            </div>
            <div className="text-sm text-gray-500">
              Pages {topic.page_start || topic.start_page}-{topic.page_end || topic.end_page}
            </div>
          </div>

          {topic.title && (
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {topic.title}
            </h1>
          )}

          {topic.description && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
              <p className="text-gray-700 leading-relaxed">
                {topic.description}
              </p>
            </div>
          )}

          <div className="prose prose-lg max-w-none">
            <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
              {topic.content}
            </div>
          </div>

          {topic.subtopics && topic.subtopics.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Subtopics</h3>
              <div className="space-y-3">
                {topic.subtopics.map((subtopic, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-800 mb-2">{subtopic.title}</h4>
                    {subtopic.description && (
                      <p className="text-gray-600 text-sm">{subtopic.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(topic.metadata || topic.id) && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-semibold text-gray-700 mb-2">Reference Information</h4>
              <div className="text-sm text-gray-600">
                <p>ID: {topic.id || topic.chunk_id}</p>
                {topic.metadata?.source_file && (
                  <p>Source: {topic.metadata.source_file}</p>
                )}
              </div>
            </div>
          )}
        </motion.div>

        {/* Navigation */}
        {navigation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-between items-center mt-6"
          >
            {navigation.previous ? (
              <button
                onClick={() => navigate(`/topic/${navigation.previous.id || navigation.previous.chunk_id}`)}
                className="btn-secondary flex items-center"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
                <span className="ml-2 text-xs text-gray-500">
                  (Pages {navigation.previous.page_start || navigation.previous.start_page}-{navigation.previous.page_end || navigation.previous.end_page})
                </span>
              </button>
            ) : (
              <div />
            )}

            {navigation.next && (
              <button
                onClick={() => navigate(`/topic/${navigation.next.id || navigation.next.chunk_id}`)}
                className="btn-secondary flex items-center"
              >
                Next
                <span className="ml-2 text-xs text-gray-500">
                  (Pages {navigation.next.page_start || navigation.next.start_page}-{navigation.next.page_end || navigation.next.end_page})
                </span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default TopicViewer;
