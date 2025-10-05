import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { processAPI } from '../api';
import { Cog, Loader, Sparkles, Download, CheckCircle, ArrowRight, ExternalLink } from 'lucide-react';

const ProcessGenerator = () => {
  const navigate = useNavigate();
  const [scenario, setScenario] = useState('');
  const [selectedStandards, setSelectedStandards] = useState(['PMBOK', 'PRINCE2', 'ISO21500', 'ISO21502']);
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [process, setProcess] = useState(null);
  const [templates, setTemplates] = useState([]);

  const allStandards = [
    { name: 'PMBOK', fullName: 'PMBOK 7' },
    { name: 'PRINCE2', fullName: 'PRINCE2' },
    { name: 'ISO21500', fullName: 'ISO 21500' },
    { name: 'ISO21502', fullName: 'ISO 21502' },
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await processAPI.getTemplates();
      setTemplates(response.data.templates);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  };

  const toggleStandard = (standard) => {
    setSelectedStandards(prev =>
      prev.includes(standard)
        ? prev.filter(s => s !== standard)
        : [...prev, standard]
    );
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!scenario.trim()) {
      toast.error('Please describe your project scenario');
      return;
    }

    setLoading(true);
    try {
      const keywordsList = keywords.split(',').map(k => k.trim()).filter(k => k);
      const response = await processAPI.generate(scenario, selectedStandards, keywordsList);
      setProcess(response.data.process);
      toast.success('Process generated successfully!');
    } catch (error) {
      toast.error('Failed to generate process');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const useTemplate = (template) => {
    setScenario(template.scenario);
    toast.success(`Template "${template.name}" loaded`);
  };

  const downloadProcess = () => {
    if (!process) return;
    
    const content = JSON.stringify(process, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project-process.json';
    a.click();
    toast.success('Process downloaded!');
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="section-title">Process Generator</h1>
          <p className="text-xl text-gray-600">
            Generate tailored project processes using AI and evidence-based recommendations
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="card sticky top-24 space-y-6"
            >
              <h3 className="text-lg font-bold flex items-center">
                <Cog className="w-5 h-5 mr-2" />
                Configure Process
              </h3>

              <form onSubmit={handleGenerate} className="space-y-6">
                {/* Scenario */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Scenario *
                  </label>
                  <textarea
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value)}
                    placeholder="Describe your project scenario, objectives, constraints, and requirements..."
                    className="input-field h-32 resize-none"
                    required
                  />
                </div>

                {/* Templates */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick Templates
                  </label>
                  <div className="space-y-2">
                    {templates.map((template) => (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => useTemplate(template)}
                        className="w-full text-left p-3 bg-gray-50 hover:bg-primary-50 rounded-lg transition-colors text-sm"
                      >
                        <div className="font-medium text-gray-900">{template.name}</div>
                        <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Keywords (optional)
                  </label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    placeholder="agile, risk, quality (comma separated)"
                    className="input-field"
                  />
                </div>

                {/* Standards Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reference Standards
                  </label>
                  <div className="space-y-2">
                    {allStandards.map((standard) => (
                      <label
                        key={standard.name}
                        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStandards.includes(standard.name)}
                          onChange={() => toggleStandard(standard.name)}
                          className="w-4 h-4 text-primary-600 rounded"
                        />
                        <span className="text-sm font-medium">{standard.fullName}</span>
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
                      <Sparkles className="w-5 h-5 inline mr-2" />
                      Generate Process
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
                <p className="text-gray-600">Generating tailored process...</p>
                <p className="text-sm text-gray-500 mt-2">Analyzing standards and best practices</p>
              </div>
            ) : process ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Header */}
                <div className="card-gradient">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">Generated Process</h3>
                    <button
                      onClick={downloadProcess}
                      className="btn-secondary flex items-center"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </button>
                  </div>
                  {process.process_overview && (
                    <p className="text-gray-700 leading-relaxed">{process.process_overview}</p>
                  )}
                </div>

                {/* Phases */}
                {process.phases && process.phases.map((phase, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="card"
                  >
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                        {index + 1}
                      </div>
                      <h4 className="text-xl font-bold text-gray-900">{phase.name}</h4>
                    </div>

                    {phase.objective && (
                      <div className="mb-4">
                        <h5 className="font-semibold text-gray-700 mb-2">Objective</h5>
                        <p className="text-gray-600">{phase.objective}</p>
                      </div>
                    )}

                    {phase.activities && phase.activities.length > 0 && (
                      <div className="mb-4">
                        <h5 className="font-semibold text-gray-700 mb-2">Activities</h5>
                        <div className="space-y-3">
                          {phase.activities.map((activity, i) => (
                            <div key={i} className="bg-gray-50 rounded-lg p-3 border">
                              {typeof activity === 'string' ? (
                                // Legacy string format
                                <div className="flex items-start">
                                  <CheckCircle className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-700">{activity}</span>
                                </div>
                              ) : (
                                // New enhanced format with references
                                <div>
                                  <div className="flex items-start mb-2">
                                    <CheckCircle className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <h6 className="font-medium text-gray-800 mb-1">{activity.title}</h6>
                                      <p className="text-gray-700 text-sm mb-2">{activity.description}</p>
                                      {activity.reference && (
                                        <button
                                          onClick={() => navigate(`/topic/${activity.reference.topic_id}`)}
                                          className="inline-flex items-center text-xs text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-2 py-1 rounded border border-primary-200 transition-colors"
                                        >
                                          <ExternalLink className="w-3 h-3 mr-1" />
                                          {activity.reference.standard} - Pages {activity.reference.pages}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {phase.deliverables && phase.deliverables.length > 0 && (
                      <div className="mb-4">
                        <h5 className="font-semibold text-gray-700 mb-2">Deliverables</h5>
                        <div className="flex flex-wrap gap-2">
                          {phase.deliverables.map((deliverable, i) => (
                            <span key={i} className="badge bg-blue-100 text-blue-800">
                              {deliverable}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {phase.practices && phase.practices.length > 0 && (
                      <div className="mb-4">
                        <h5 className="font-semibold text-gray-700 mb-2">Recommended Practices</h5>
                        <ul className="space-y-1">
                          {phase.practices.map((practice, i) => (
                            <li key={i} className="flex items-start text-sm">
                              <ArrowRight className="w-4 h-4 text-primary-500 mr-2 flex-shrink-0 mt-0.5" />
                              <span className="text-gray-600">{practice}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {phase.evidence && phase.evidence.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-700 mb-2 text-sm">Evidence from Standards</h5>
                        <div className="space-y-2">
                          {phase.evidence.map((ev, i) => (
                            <div key={i} className="text-xs text-gray-600">
                              <span className="font-medium">{ev.standard}</span> (Pages {ev.pages})
                              {ev.quote && <p className="italic mt-1">"{ev.quote}"</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}

                {/* Tailoring Rationale */}
                {process.tailoring_rationale && (
                  <div className="card bg-purple-50">
                    <h4 className="text-lg font-bold mb-3 text-purple-900">Tailoring Rationale</h4>
                    <p className="text-gray-700">{process.tailoring_rationale}</p>
                  </div>
                )}

                {/* Additional Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  {process.risk_considerations && process.risk_considerations.length > 0 && (
                    <div className="card bg-amber-50">
                      <h4 className="text-lg font-bold mb-3 text-amber-900">Risk Considerations</h4>
                      <ul className="space-y-2">
                        {process.risk_considerations.map((risk, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start">
                            <span className="mr-2">⚠️</span>
                            {risk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {process.success_factors && process.success_factors.length > 0 && (
                    <div className="card bg-green-50">
                      <h4 className="text-lg font-bold mb-3 text-green-900">Success Factors</h4>
                      <ul className="space-y-2">
                        {process.success_factors.map((factor, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start">
                            <span className="mr-2">✅</span>
                            {factor}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="card text-center py-20">
                <Sparkles className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-2">No process generated yet</p>
                <p className="text-sm text-gray-500">
                  Describe your project scenario and generate a tailored process
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessGenerator;
