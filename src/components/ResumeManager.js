import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, FileText, Eye, Download, Edit, Trash2, Star, Plus,
  X, Check, Save, Template, Settings, Lock, Globe, Users,
  Briefcase, GraduationCap, Award, Code, Mail, Phone, MapPin,
  Calendar, Building, ChevronDown, ChevronUp
} from 'lucide-react';
import { resumesAPI } from '../api';

const ResumeManager = ({ user, darkMode }) => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('manage');
  const [showBuilder, setShowBuilder] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const fileInputRef = useRef(null);

  // Resume builder state
  const [builderData, setBuilderData] = useState({
    template: 'No ,itmodern',
    sections: [
      {
        type: 'personal',
        title: 'Personal Information',
        content: {
          fullName: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          location: user?.location?.city || '',
          linkedin: user?.linkedin || '',
          github: user?.github || ''
        },
        order: 1
      },
      {
        type: 'experience',
        title: 'Work Experience',
        content: [],
        order: 2
      },
      {
        type: 'education',
        title: 'Education',
        content: [],
        order: 3
      },
      {
        type: 'skills',
        title: 'Skills',
        content: [],
        order: 4
      }
    ]
  });

  const templates = [
    { id: 'modern', name: 'Modern', color: 'from-blue-500 to-purple-500' },
    { id: 'classic', name: 'Classic', color: 'from-gray-600 to-gray-800' },
    { id: 'minimal', name: 'Minimal', color: 'from-green-500 to-teal-500' },
    { id: 'creative', name: 'Creative', color: 'from-pink-500 to-red-500' },
    { id: 'professional', name: 'Professional', color: 'from-indigo-500 to-blue-500' }
  ];

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoading(true);
      const response = await resumesAPI.getUserResumes();
      setResumes(response.data);
    } catch (error) {
      console.error('Error loading resumes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PDF, DOC, DOCX, or TXT file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ""));

    try {
      setLoading(true);
      const response = await resumesAPI.uploadResume(formData);
      setResumes(prev => [response.data, ...prev]);
      alert('Resume uploaded successfully!');
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload resume');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteResume = async (resumeId) => {
    setResumeToDelete(resumeId);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteResume = async () => {
    if (!resumeToDelete) return;
    
    try {
      await resumesAPI.deleteResume(resumeToDelete);
      setResumes(prev => prev.filter(r => r._id !== resumeToDelete));
      alert('Resume deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete resume');
    } finally {
      setShowDeleteConfirm(false);
      setResumeToDelete(null);
    }
  };

  const cancelDeleteResume = () => {
    setShowDeleteConfirm(false);
    setResumeToDelete(null);
  };

  const handleSetPrimary = async (resumeId) => {
    try {
      await resumesAPI.setPrimaryResume(resumeId);
      setResumes(prev => prev.map(r => ({
        ...r,
        isPrimary: r._id === resumeId
      })));
      alert('Primary resume updated!');
    } catch (error) {
      console.error('Set primary error:', error);
      alert('Failed to set primary resume');
    }
  };

  const handleDownload = (resume) => {
    window.open(resume.fileUrl, '_blank');
  };

  const handleSaveBuilder = async () => {
    try {
      setLoading(true);
      const response = await resumesAPI.createFromBuilder(builderData);
      setResumes(prev => [response.data, ...prev]);
      setShowBuilder(false);
      alert('Resume created successfully!');
    } catch (error) {
      console.error('Save builder error:', error);
      alert('Failed to create resume');
    } finally {
      setLoading(false);
    }
  };

  const addExperience = () => {
    setBuilderData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.type === 'experience'
          ? {
              ...section,
              content: [...section.content, {
                company: '',
                position: '',
                duration: '',
                description: ''
              }]
            }
          : section
      )
    }));
  };

  const addEducation = () => {
    setBuilderData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.type === 'education'
          ? {
              ...section,
              content: [...section.content, {
                institution: '',
                degree: '',
                year: ''
              }]
            }
          : section
      )
    }));
  };

  const addSkill = () => {
    setBuilderData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.type === 'skills'
          ? {
              ...section,
              content: [...section.content, '']
            }
          : section
      )
    }));
  };

  const updateSectionContent = (sectionType, index, field, value) => {
    setBuilderData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.type === sectionType
          ? {
              ...section,
              content: Array.isArray(section.content)
                ? section.content.map((item, i) =>
                    i === index
                      ? (typeof item === 'string' ? value : { ...item, [field]: value })
                      : item
                  )
                : { ...section.content, [field]: value }
            }
          : section
      )
    }));
  };

  const removeItem = (sectionType, index) => {
    setBuilderData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.type === sectionType
          ? {
              ...section,
              content: Array.isArray(section.content)
                ? section.content.filter((_, i) => i !== index)
                : section.content
            }
          : section
      )
    }));
  };

  return (
    <div className="space-y-6">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={cancelDeleteResume}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`p-6 rounded-2xl shadow-2xl max-w-md w-full mx-4 ${darkMode ? 'bg-slate-800' : 'bg-white'}`}
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center">
                <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${darkMode ? 'bg-red-900/30' : 'bg-red-100'}`}>
                  <Trash2 className="w-8 h-8 text-red-500" />
                </div>
                <h3 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Delete Resume
                </h3>
                <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Are you sure you want to delete this resume? This action cannot be undone.
                </p>
                <div className="flex space-x-3 justify-center">
                  <button
                    onClick={cancelDeleteResume}
                    className={`px-6 py-2 rounded-xl font-semibold transition-all ${
                      darkMode 
                        ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDeleteResume}
                    className="px-6 py-2 rounded-xl font-semibold bg-red-500 text-white hover:bg-red-600 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white">Resume Manager</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your resumes and create new ones</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setActiveTab('manage')}
            className={`px-6 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'manage'
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            Manage Resumes
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-6 py-3 rounded-2xl font-bold transition-all ${
              activeTab === 'builder'
                ? 'bg-purple-500 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
            }`}
          >
            Resume Builder
          </button>
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'manage' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Upload Section */}
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Resume</h3>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-2xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
                >
                  <Upload className="w-5 h-5" />
                  <span>{loading ? 'Uploading...' : 'Upload Resume'}</span>
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Supported formats: PDF, DOC, DOCX, TXT (Max 5MB)
              </p>
            </div>

            {/* Resumes List */}
            <div className="space-y-4">
              {loading && resumes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-4">Loading resumes...</p>
                </div>
              ) : resumes.length === 0 ? (
                <div className="text-center py-12 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl border border-white/50 dark:border-slate-700">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No resumes yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">Upload your first resume or use the resume builder</p>
                  <button
                    onClick={() => setActiveTab('builder')}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-bold hover:shadow-lg transition-all"
                  >
                    Create with Builder
                  </button>
                </div>
              ) : (
                resumes.map((resume) => (
                  <motion.div
                    key={resume._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50 dark:border-slate-700 hover:shadow-2xl transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-2xl">
                          <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="text-xl font-bold text-gray-900 dark:text-white">{resume.title}</h4>
                            {resume.isPrimary && (
                              <div className="flex items-center space-x-1 bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 rounded-full">
                                <Star className="w-4 h-4 text-yellow-600 dark:text-yellow-400 fill-current" />
                                <span className="text-xs font-bold text-yellow-700 dark:text-yellow-300">Primary</span>
                              </div>
                            )}
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {resume.fileType.toUpperCase()} • {(resume.fileSize / 1024 / 1024).toFixed(2)} MB • Updated {new Date(resume.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleDownload(resume)}
                          className="p-2 bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 rounded-xl hover:bg-green-200 dark:hover:bg-green-800/50 transition-all"
                          title="Download"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        {!resume.isPrimary && (
                          <button
                            onClick={() => handleSetPrimary(resume._id)}
                            className="p-2 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-600 dark:text-yellow-400 rounded-xl hover:bg-yellow-200 dark:hover:bg-yellow-800/50 transition-all"
                            title="Set as Primary"
                          >
                            <Star className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteResume(resume._id)}
                          className="p-2 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-200 dark:hover:bg-red-800/50 transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'builder' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Template Selection */}
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Choose Template</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => setBuilderData(prev => ({ ...prev, template: template.id }))}
                    className={`p-4 rounded-2xl border-2 transition-all ${
                      builderData.template === template.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className={`w-full h-20 bg-gradient-to-br ${template.color} rounded-xl mb-3`}></div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{template.name}</h4>
                  </button>
                ))}
              </div>
            </div>

            {/* Builder Form */}
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Build Your Resume</h3>
                <button
                  onClick={handleSaveBuilder}
                  disabled={loading}
                  className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-teal-500 text-white px-6 py-3 rounded-2xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
                >
                  <Save className="w-5 h-5" />
                  <span>{loading ? 'Saving...' : 'Save Resume'}</span>
                </button>
              </div>

              <div className="space-y-6">
                {builderData.sections.map((section, sectionIndex) => (
                  <div key={section.type} className="border border-gray-200 dark:border-slate-600 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white">{section.title}</h4>
                    </div>

                    {section.type === 'personal' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={section.content.fullName}
                          onChange={(e) => updateSectionContent('personal', 0, 'fullName', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={section.content.email}
                          onChange={(e) => updateSectionContent('personal', 0, 'email', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <input
                          type="tel"
                          placeholder="Phone"
                          value={section.content.phone}
                          onChange={(e) => updateSectionContent('personal', 0, 'phone', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                        <input
                          type="text"
                          placeholder="Location"
                          value={section.content.location}
                          onChange={(e) => updateSectionContent('personal', 0, 'location', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        />
                      </div>
                    )}

                    {section.type === 'experience' && (
                      <div className="space-y-4">
                        {section.content.map((exp, index) => (
                          <div key={index} className="p-4 bg-gray-50 dark:bg-slate-700 rounded-xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                              <input
                                type="text"
                                placeholder="Company"
                                value={exp.company}
                                onChange={(e) => updateSectionContent('experience', index, 'company', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                              <input
                                type="text"
                                placeholder="Position"
                                value={exp.position}
                                onChange={(e) => updateSectionContent('experience', index, 'position', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                              <input
                                type="text"
                                placeholder="Duration (e.g., Jan 2020 - Present)"
                                value={exp.duration}
                                onChange={(e) => updateSectionContent('experience', index, 'duration', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <textarea
                              placeholder="Job Description"
                              value={exp.description}
                              onChange={(e) => updateSectionContent('experience', index, 'description', e.target.value)}
                              rows={3}
                              className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                            />
                            <button
                              onClick={() => removeItem('experience', index)}
                              className="mt-2 text-red-500 hover:text-red-700 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addExperience}
                          className="flex items-center space-x-2 bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Experience</span>
                        </button>
                      </div>
                    )}

                    {section.type === 'education' && (
                      <div className="space-y-4">
                        {section.content.map((edu, index) => (
                          <div key={index} className="p-4 bg-gray-50 dark:bg-slate-700 rounded-xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <input
                                type="text"
                                placeholder="Institution"
                                value={edu.institution}
                                onChange={(e) => updateSectionContent('education', index, 'institution', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                              <input
                                type="text"
                                placeholder="Degree"
                                value={edu.degree}
                                onChange={(e) => updateSectionContent('education', index, 'degree', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                              <input
                                type="text"
                                placeholder="Year"
                                value={edu.year}
                                onChange={(e) => updateSectionContent('education', index, 'year', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                              />
                            </div>
                            <button
                              onClick={() => removeItem('education', index)}
                              className="mt-2 text-red-500 hover:text-red-700 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addEducation}
                          className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-600 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Education</span>
                        </button>
                      </div>
                    )}

                    {section.type === 'skills' && (
                      <div className="space-y-4">
                        {section.content.map((skill, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <input
                              type="text"
                              placeholder="Skill"
                              value={skill}
                              onChange={(e) => updateSectionContent('skills', index, null, e.target.value)}
                              className="flex-1 px-4 py-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                            <button
                              onClick={() => removeItem('skills', index)}
                              className="p-2 text-red-500 hover:text-red-700 transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addSkill}
                          className="flex items-center space-x-2 bg-purple-500 text-white px-4 py-2 rounded-xl hover:bg-purple-600 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Skill</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResumeManager;
