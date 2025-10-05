import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { comparisonAPI } from '../api';
import { GitCompare, Loader, ExternalLink, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';

const Comparison = () => {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [selectedStandards, setSelectedStandards] = useState(['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502']);
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState(null);

  const allStandards = [
    { name: 'PMBOK', fullName: 'PMBOK 7', color: 'bg-blue-500' },
    { name: 'PRINCE2', fullName: 'PRINCE2', color: 'bg-purple-500' },
    { name: 'ISO21500', fullName: 'ISO 21500', color: 'bg-green-500' },
    { name: 'ISO21502', fullName: 'ISO 21502', color: 'bg-amber-500' },
  ];

  const commonTopics = [
    'Risk Management',
    'Stakeholder Management',
    'Quality Management',
    'Resource Management',
    'Schedule Management',
    'Project Governance',
    'Change Management',
    'Communication',
  ];

  const toggleStandard = (standard) => {
    setSelectedStandards(prev =>
      prev.includes(standard)
        ? prev.filter(s => s !== standard)
        : [...prev, standard]
    );
  };

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }
    if (selectedStandards.length < 2) {
      toast.error('Please select at least 2 standards');
      return;
    }

    setLoading(true);
    try {
      const response = await comparisonAPI.compare(topic, selectedStandards);
      setComparison(response.data.comparison);
      toast.success('Comparison generated successfully!');
    } catch (error) {
      toast.error('Failed to generate comparison');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="section-title">Standards Comparison</h1>
          <p className="text-xl text-gray-600">
            Compare project management standards on any topic with AI-powered insights
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card sticky top-24"
            >
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <GitCompare className="w-5 h-5 mr-2" />
                Configure Comparison
              </h3>

              <form onSubmit={handleCompare} className="space-y-6">
                {/* Topic Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topic to Compare
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Risk Management"
                    className="input-field"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {commonTopics.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-primary-100 rounded-full transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Standards Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Standards (min 2)
                  </label>
                  <div className="space-y-2">
                    {allStandards.map((standard) => (
                      <label
                        key={standard.name}
                        className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStandards.includes(standard.name)}
                          onChange={() => toggleStandard(standard.name)}
                          className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                        />
                        <div className={`w-3 h-3 rounded-full ${standard.color}`} />
                        <span className="font-medium">{standard.fullName}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full"
                >
                  {loading ? (
                    <Loader className="w-5 h-5 animate-spin mx-auto" />
                  ) : (
                    <>
                      <GitCompare className="w-5 h-5 inline mr-2" />
                      Generate Comparison
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="card text-center py-20">
                <Loader className="w-12 h-12 animate-spin mx-auto mb-4 text-primary-600" />
                <p className="text-gray-600">Analyzing standards with AI...</p>
                <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
              </div>
            ) : comparison ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Summary */}
                <div className="card-gradient">
                  <h3 className="text-2xl font-bold mb-4 text-gray-900">
                    Comparison: {comparison.topic}
                  </h3>
                  {comparison.summary && (
                    <p className="text-gray-700 leading-relaxed">{comparison.summary}</p>
                  )}
                </div>

                {/* Similarities */}
                {comparison.similarities && comparison.similarities.length > 0 && (
                  <div className="card">
                    <h4 className="text-xl font-bold mb-4 flex items-center text-green-700">
                      <CheckCircle2 className="w-6 h-6 mr-2" />
                      Similarities
                    </h4>
                    <div className="space-y-4">
                      {comparison.similarities.map((sim, index) => (
                        <div key={index} className="bg-green-50 rounded-lg p-4">
                          <h5 className="font-semibold text-gray-900 mb-2">{sim.aspect}</h5>
                          <p className="text-gray-700 mb-3">{sim.description}</p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {sim.standards?.map((std) => (
                              <span key={std} className={`badge badge-${std.toLowerCase()}`}>
                                {std}
                              </span>
                            ))}
                          </div>
                          {sim.references && sim.references.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-gray-600">Related Topics:</p>
                              {sim.references.map((ref, i) => (
                                <button
                                  key={i}
                                  onClick={() => navigate(`/topic/${ref.chunk_id}`)}
                                  className="block w-full text-left text-xs text-primary-600 hover:text-primary-700 hover:bg-primary-50 p-2 rounded border border-primary-200"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="flex items-center">
                                      <ExternalLink className="w-3 h-3 mr-1" />
                                      {ref.title}
                                    </span>
                                    <span className="text-gray-500">Pages {ref.pages}</span>
                                  </div>
                                  {ref.description && (
                                    <p className="text-gray-600 mt-1 text-xs">{ref.description.substring(0, 100)}...</p>
                                  )}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Differences */}
                {comparison.differences && comparison.differences.length > 0 && (
                  <div className="card">
                    <h4 className="text-xl font-bold mb-4 flex items-center text-amber-700">
                      <XCircle className="w-6 h-6 mr-2" />
                      Differences
                    </h4>
                    <div className="space-y-4">
                      {comparison.differences.map((diff, index) => (
                        <div key={index} className="bg-amber-50 rounded-lg p-4">
                          <h5 className="font-semibold text-gray-900 mb-2">{diff.aspect}</h5>
                          {diff.description && (
                            <p className="text-gray-700 mb-4">{diff.description}</p>
                          )}
                          <div className="space-y-4">
                            {diff.comparisons?.map((comp, i) => (
                              <div key={i} className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center justify-between mb-2">
                                  <span className={`badge badge-${comp.standard.toLowerCase()}`}>
                                    {comp.standard}
                                  </span>
                                  {comp.pages && (
                                    <span className="text-xs text-gray-500">Pages {comp.pages}</span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-700 font-medium mb-2">{comp.approach}</p>
                                {comp.details && (
                                  <p className="text-sm text-gray-600 mb-3">{comp.details}</p>
                                )}
                                {comp.references && comp.references.length > 0 && (
                                  <div className="space-y-2">
                                    <p className="text-xs font-medium text-gray-600">Related Topics:</p>
                                    {comp.references.map((ref, refIndex) => (
                                      <button
                                        key={refIndex}
                                        onClick={() => navigate(`/topic/${ref.chunk_id}`)}
                                        className="block w-full text-left text-xs text-primary-600 hover:text-primary-700 hover:bg-primary-50 p-2 rounded border border-primary-200"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="flex items-center">
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            {ref.title}
                                          </span>
                                          <span className="text-gray-500">Pages {ref.pages}</span>
                                        </div>
                                        {ref.description && (
                                          <p className="text-gray-600 mt-1 text-xs">{ref.description.substring(0, 100)}...</p>
                                        )}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Unique Points */}
                {comparison.unique_points && comparison.unique_points.length > 0 && (
                  <div className="card">
                    <h4 className="text-xl font-bold mb-4 flex items-center text-purple-700">
                      <Lightbulb className="w-6 h-6 mr-2" />
                      Unique Points
                    </h4>
                    <div className="space-y-4">
                      {comparison.unique_points.map((unique, index) => (
                        <div key={index} className="bg-purple-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="badge badge-{unique.standard?.toLowerCase() || 'default'}">
                              {unique.standard}
                            </span>
                            {unique.pages && (
                              <span className="text-xs text-gray-500">Pages {unique.pages}</span>
                            )}
                          </div>
                          <p className="text-gray-800">{unique.point}</p>
                          {unique.chunk_id && (
                            <button
                              onClick={() => navigate(`/topic/${unique.chunk_id}`)}
                              className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center"
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              View full context
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="card text-center py-20">
                <GitCompare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-2">No comparison yet</p>
                <p className="text-sm text-gray-500">
                  Enter a topic and select standards to generate a comparison
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;
