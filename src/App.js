import React, { createContext, useContext, useState, useEffect } from 'react';
import './App.css';

const ThemeContext = createContext();

export const useTheme = () => {
  return useContext(ThemeContext);
};

export const ThemeProvider = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  
  const toggleTheme = () => {
    setIsDarkTheme(prev => !prev);
    document.body.classList.toggle('dark-theme');
    document.body.classList.toggle('light-theme');
  };
  
  useEffect(() => {
    // Check for saved theme preference or respect OS preference
    const savedTheme = localStorage.getItem('mindscribe-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkTheme(true);
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem('mindscribe-theme', isDarkTheme ? 'dark' : 'light');
  }, [isDarkTheme]);
  
  const value = {
    isDarkTheme,
    toggleTheme
  };
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};


export const ThemeToggle = () => {
  const { isDarkTheme, toggleTheme } = useTheme();
  
  return (
    <button className="theme-toggle" onClick={toggleTheme}>
      <i className={isDarkTheme ? 'fas fa-sun' : 'fas fa-moon'}></i>
    </button>
  );
};



export const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className="notification">
      <i className={`fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}`}></i>
      <span>{message}</span>
    </div>
  );
};


export  const Calendar = ({ entries, selectedDate, onDateSelect }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const daysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };
  
  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };
  
  const hasEntryForDate = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return entries.some(entry => entry.date === dateString);
  };
  
  const changeMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };
  
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysCount = daysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day"></div>);
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysCount; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toISOString().split('T')[0];
      const isSelected = selectedDate === dateString;
      const hasEntry = hasEntryForDate(date);
      
      days.push(
        <div
          key={day}
          className={`calendar-day ${hasEntry ? 'has-entry' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => onDateSelect(dateString)}
        >
          {day}
        </div>
      );
    }
    
    return days;
  };
  
  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={() => changeMonth(-1)}>
          <i className="fas fa-chevron-left"></i>
        </button>
        <h4>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h4>
        <button onClick={() => changeMonth(1)}>
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>
      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} style={{ textAlign: 'center', fontWeight: 'bold' }}>{day}</div>
        ))}
        {renderCalendarDays()}
      </div>
    </div>
  );
};



export   const DiaryEntry = ({ entry, isActive, onClick }) => {
  const moodIcons = {
    'Sad': '😢',
    'Neutral': '😐',
    'Happy': '😊',
    'Excited': '😍'
  };
  
  return (
    <div className={`entry-item ${isActive ? 'active' : ''}`} onClick={onClick}>
      <h3>{entry.title}</h3>
      <p>{new Date(entry.date).toLocaleDateString()}</p>
      <span className="entry-mood">{moodIcons[entry.mood]}</span>
    </div>
  );
};




export const MoodSelector = ({ selectedMood, onMoodChange }) => {
  const moods = [
    { icon: '😢', label: 'Sad' },
    { icon: '😐', label: 'Neutral' },
    { icon: '😊', label: 'Happy' },
    { icon: '😍', label: 'Excited' }
  ];

  return (
    <div className="mood-selector">
      {moods.map(mood => (
        <button
          key={mood.label}
          className={`mood-btn ${selectedMood === mood.label ? 'active' : ''}`}
          onClick={() => onMoodChange(mood.label)}
          aria-label={mood.label}
        >
          {mood.icon}
        </button>
      ))}
    </div>
  );
};


export const AIPanel = ({ content }) => {
  // Mock AI analysis based on content
  const analyzeSentiment = (text) => {
    if (!text) return { icon: '😐', label: 'Neutral', color: '#666' };
    
    const positiveWords = ['happy', 'joy', 'love', 'excited', 'good', 'great', 'wonderful'];
    const negativeWords = ['sad', 'angry', 'hate', 'bad', 'terrible', 'awful'];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) return { icon: '😊', label: 'Positive', color: '#4caf50' };
    if (negativeCount > positiveCount) return { icon: '😢', label: 'Negative', color: '#f44336' };
    return { icon: '😐', label: 'Neutral', color: '#666' };
  };
  
  const generateTags = (text) => {
    if (!text) return [];
    
    const commonWords = new Set(['the', 'and', 'is', 'in', 'to', 'of', 'for', 'on', 'with', 'at', 'by']);
    const words = text.toLowerCase().split(/\s+/);
    const wordCount = {};
    
    words.forEach(word => {
      if (word.length > 4 && !commonWords.has(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });
    
    return Object.keys(wordCount)
      .sort((a, b) => wordCount[b] - wordCount[a])
      .slice(0, 5);
  };
  
  const getWritingSuggestions = (text) => {
    if (!text) return "Write more to get suggestions";
    
    if (text.length < 100) {
      return "Consider writing more details about your day";
    }
    
    const sentences = text.split(/[.!?]+/);
    if (sentences.length < 3) {
      return "Try to express your thoughts in complete sentences";
    }
    
    return "Your writing is engaging. Consider adding how events made you feel";
  };
  
  const sentiment = analyzeSentiment(content);
  const tags = generateTags(content);
  const suggestion = getWritingSuggestions(content);
  
  // Daily quote - in a real app, this would come from an API
  const dailyQuotes = [
    {
      text: "The journey of a thousand miles begins with a single step.",
      author: "Lao Tzu"
    },
    {
      text: "Life is what happens when you're busy making other plans.",
      author: "John Lennon"
    },
    {
      text: "The only way to do great work is to love what you do.",
      author: "Steve Jobs"
    }
  ];
  
  const randomQuote = dailyQuotes[Math.floor(Math.random() * dailyQuotes.length)];
  
  return (
    <div className="ai-panel">
      <h2><i className="fas fa-robot"></i> AI Insights</h2>
      
      <div className="quote-container">
        <p>"{randomQuote.text}"</p>
        <p className="quote-author">- {randomQuote.author}</p>
      </div>
      
      <div className="ai-feature">
        <h3>Sentiment Analysis</h3>
        <div className="sentiment-display">
          <span className="sentiment-icon">{sentiment.icon}</span>
          <span>{sentiment.label}</span>
        </div>
      </div>
      
      <div className="ai-feature">
        <h3>Auto Tags</h3>
        <div>
          {tags.length > 0 ? (
            tags.map(tag => <span key={tag} className="tag">{tag}</span>)
          ) : (
            <p>No tags generated yet</p>
          )}
        </div>
      </div>
      
      <div className="ai-feature">
        <h3>Writing Suggestions</h3>
        <p className="suggestion">{suggestion}</p>
      </div>
      
      <button className="ai-button">
        <i className="fas fa-magic"></i> Generate Journal Prompt
      </button>
      
      <div className="stats-container">
        <h3><i className="fas fa-chart-pie"></i> Writing Stats</h3>
        <div className="stat-item">
          <span>Words:</span>
          <span>{content ? content.split(/\s+/).length : 0}</span>
        </div>
        <div className="stat-item">
          <span>Characters:</span>
          <span>{content ? content.length : 0}</span>
        </div>
        <div className="stat-item">
          <span>Sentences:</span>
          <span>{content ? content.split(/[.!?]+/).length - 1 : 0}</span>
        </div>
      </div>
      
      <div className="goal-tracker">
        <h3><i className="fas fa-trophy"></i> Writing Goal</h3>
        <p>You've written 5 days in a row!</p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: '70%' }}></div>
        </div>
        <p>70% of your weekly goal</p>
      </div>
    </div>
  );
};


const App = () => {
  const [entries, setEntries] = useState(() => {
    const savedEntries = localStorage.getItem('mindscribe_entries');
    return savedEntries ? JSON.parse(savedEntries) : [
      { id: 1, title: 'A Beautiful Day', content: 'Today I went for a walk in the park. The weather was wonderful and I felt happy.', date: '2023-06-15', mood: 'Happy' },
      { id: 2, title: 'Productive Day', content: 'Finished my React project and felt accomplished. Great day overall!', date: '2023-06-14', mood: 'Excited' },
      { id: 3, title: 'Rainy Thoughts', content: 'It rained all day. I stayed indoors and read a book. It was peaceful.', date: '2023-06-13', mood: 'Neutral' }
    ];
  });
  
  const [activeEntry, setActiveEntry] = useState(entries[0]);
  const [title, setTitle] = useState(entries[0].title);
  const [content, setContent] = useState(entries[0].content);
  const [mood, setMood] = useState(entries[0].mood);
  const [tags, setTags] = useState(entries[0].tags || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [notification, setNotification] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
    const [drawingData, setDrawingData] = useState('');
    const [showDrawingPanel, setShowDrawingPanel] = useState(false);
    const [voiceNote, setVoiceNote] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState(null);
    const [showReminderModal, setShowReminderModal] = useState(false);
    const [reminderTime, setReminderTime] = useState('21:00');
    const [hasNotificationPermission, setHasNotificationPermission] = useState(false);
  
  useEffect(() => {
          const savedEntries = localStorage.getItem('mindscribe_entries');
          if (savedEntries) {
            setEntries(JSON.parse(savedEntries));
            setActiveEntry(JSON.parse(savedEntries)[0]);
          }
      
          const savedReminder = localStorage.getItem('mindscribe_reminder');
          if (savedReminder) {
            setReminderTime(savedReminder);
          }
      
          // Check notification permission
          if ('Notification' in window) {
            setHasNotificationPermission(Notification.permission === 'granted');
          }
  }, []);

  useEffect(() => {
    localStorage.setItem('mindscribe_entries', JSON.stringify(entries));
  }, [entries]);
  
  useEffect(() => {
    if (activeEntry) {
      setTitle(activeEntry.title);
      setContent(activeEntry.content);
      setMood(activeEntry.mood);
      setTags(activeEntry.tags || []);
      setDrawingData(activeEntry.drawing || '');
    }
  }, [activeEntry]);

  const requestNotificationPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        setHasNotificationPermission(permission === 'granted');
      });
    }
  };

  // Set up daily reminder
  const setupDailyReminder = () => {
    localStorage.setItem('mindscribe_reminder', reminderTime);
    
    // In a real app, you would set up a background task or use service workers
    // This is a simplified version
    setNotification(`Daily reminder set for ${reminderTime}`);
    setShowReminderModal(false);
  };
  
  const createNewEntry = () => {
    const newEntry = {
      id: Date.now(),
      title: 'New Entry',
      content: '',
      date: new Date().toISOString().split('T')[0],
      mood: 'Neutral'
    };
    
    setEntries([newEntry, ...entries]);
    setActiveEntry(newEntry);
    showNotification('New entry created!', 'success');
  };
  
  const saveEntry = () => {
    const updatedEntries = entries.map(entry => 
      entry.id === activeEntry.id 
        ? { ...entry, title, content, mood }
        : entry
    );
    
    setEntries(updatedEntries);
    setActiveEntry({ ...activeEntry, title, content, mood });
    showNotification('Entry saved successfully!', 'success');
  };
  
  const deleteEntry = () => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      const updatedEntries = entries.filter(entry => entry.id !== activeEntry.id);
      setEntries(updatedEntries);
      
      if (updatedEntries.length > 0) {
        setActiveEntry(updatedEntries[0]);
      } else {
        const newEntry = {
          id: Date.now(),
          title: 'New Entry',
          content: '',
          date: new Date().toISOString().split('T')[0],
          mood: 'Neutral'
        };
        setEntries([newEntry]);
        setActiveEntry(newEntry);
      }
      
      showNotification('Entry deleted', 'success');
    }
  };
  
  const showNotification = (message, type) => {
    setNotification({ message, type });
  };
  
  const closeNotification = () => {
    setNotification(null);
  };
  
  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || entry.mood === filter;
    
    const matchesDate = !selectedDate || entry.date === selectedDate;
    
    return matchesSearch && matchesFilter && matchesDate;
  });
  
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    
    // Find if there's an entry for this date
    const entryForDate = entries.find(entry => entry.date === date);
    if (entryForDate) {
      setActiveEntry(entryForDate);
    }
  };
  
  const exportData = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'mindscribe_entries.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully!', 'success');
  };
  
  const importData = (event) => {
    const fileReader = new FileReader();
    fileReader.readAsText(event.target.files[0], "UTF-8");
    fileReader.onload = e => {
      try {
        const importedEntries = JSON.parse(e.target.result);
        setEntries(importedEntries);
        setActiveEntry(importedEntries[0]);
        showNotification('Data imported successfully!', 'success');
      } catch (error) {
        showNotification('Error importing data', 'error');
      }
    };
  };
  
  const triggerImport = () => {
    document.getElementById('import-file').click();
  };

  const startDrawing = () => {
    setIsDrawing(true);
    setShowDrawingPanel(true);
  };

  const saveDrawing = () => {
    setIsDrawing(false);
    // Drawing is automatically saved in the drawingData state
    showNotification('Drawing saved', 'success');
  };

  const cancelDrawing = () => {
    setIsDrawing(false);
    setShowDrawingPanel(false);
    setDrawingData('');
  };

  // Start voice recording
  const startRecording = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const audioChunks = [];
        
        recorder.ondataavailable = (e) => {
          audioChunks.push(e.data);
        };
        
        recorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
          const audioUrl = URL.createObjectURL(audioBlob);
          setVoiceNote(audioUrl);
          
          // In a real app, you would save this to your database
          // For this demo, we'll just store it in state
        };
        
        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        showNotification('Microphone access denied', 'error');
      }
    } else {
      showNotification('Voice recording not supported in your browser', 'error');
    }
  };

  // Stop voice recording
  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      
      // Stop all audio tracks
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  // Add a tag to the current entry
  const addTag = (tagText) => {
    if (tagText.trim() && !tags.includes(tagText.trim())) {
      const newTags = [...tags, tagText.trim()];
      setTags(newTags);
      
      // Auto-save the tags
      const updatedEntries = entries.map(entry => 
        entry.id === activeEntry.id 
          ? { ...entry, tags: newTags }
          : entry
      );
      setEntries(updatedEntries);
    }
  };

  // Remove a tag from the current entry
  const removeTag = (tagToRemove) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    
    // Auto-save the tags
    const updatedEntries = entries.map(entry => 
      entry.id === activeEntry.id 
        ? { ...entry, tags: newTags }
        : entry
    );
    setEntries(updatedEntries);
  };
  
  return (
    <ThemeProvider>
      <div className="app">
        <header className="header">
          <h1><i className="fas fa-book"></i> MindScribe</h1>
          <p>Your personal AI-powered diary</p>
          <div className="user-menu">
            <button className="user-avatar" onClick={exportData}>
              <i className="fas fa-file-export"></i>
            </button>
            <button className="user-avatar" onClick={triggerImport}>
              <i className="fas fa-file-import"></i>
            </button>
            <input 
              type="file" 
              id="import-file" 
              style={{display: 'none'}} 
              onChange={importData} 
              accept=".json" 
            />
            <div className="user-avatar">
              <i className="fas fa-user"></i>
            </div>
          </div>
          <ThemeToggle />
        </header>
        
        <div className="main-content">
          <div className="sidebar">
            <div className="search-box">
              <input 
                type="text" 
                placeholder="Search entries..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button>
                <i className="fas fa-search"></i>
              </button>
            </div>
            
            <Calendar 
              entries={entries} 
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
            />
            
            <div className="filter-options">
              <button 
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-btn ${filter === 'Happy' ? 'active' : ''}`}
                onClick={() => setFilter('Happy')}
              >
                😊
              </button>
              <button 
                className={`filter-btn ${filter === 'Neutral' ? 'active' : ''}`}
                onClick={() => setFilter('Neutral')}
              >
                😐
              </button>
              <button 
                className={`filter-btn ${filter === 'Sad' ? 'active' : ''}`}
                onClick={() => setFilter('Sad')}
              >
                😢
              </button>
            </div>
            
            <button className="new-entry-btn" onClick={createNewEntry}>
              <i className="fas fa-plus"></i> New Entry
            </button>
            
            <div className="entry-list">
              <h3>Recent Entries ({filteredEntries.length})</h3>
              {filteredEntries.map(entry => (
                <DiaryEntry 
                  key={entry.id} 
                  entry={entry} 
                  isActive={activeEntry.id === entry.id}
                  onClick={() => setActiveEntry(entry)}
                />
              ))}
            </div>
          </div>
          
          <div className="editor-container">
            <div className="editor-header">
              <input
                type="text"
                className="entry-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Entry Title"
              />
              <button className="toolbar-btn" onClick={deleteEntry} title="Delete entry">
                <i className="fas fa-trash"></i>
              </button>
            </div>
            
            <div className="editor-toolbar">
              <button className="toolbar-btn"><i className="fas fa-bold"></i></button>
              <button className="toolbar-btn"><i className="fas fa-italic"></i></button>
              <button className="toolbar-btn"><i className="fas fa-list-ul"></i></button>
              <button className="toolbar-btn"><i className="fas fa-image"></i></button>
              <button className="toolbar-btn"><i className="fas fa-link"></i></button>
              <button className="toolbar-btn"><i className="fas fa-undo"></i></button>
              <button className="toolbar-btn"><i className="fas fa-redo"></i></button>
              <button className="toolbar-btn" onClick={startDrawing}><i className="fas fa-paint-brush"></i></button>
            <button className="toolbar-btn" onClick={isRecording ? stopRecording : startRecording}>
              <i className={`fas ${isRecording ? 'fa-stop-circle' : 'fa-microphone'}`}></i>
            </button>
            </div>

            {voiceNote && (
            <div className="voice-note-player">
              <audio controls src={voiceNote}></audio>
              <button onClick={() => setVoiceNote(null)} className="remove-voice">
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}
          
          {showDrawingPanel && (
            <div className="drawing-panel">
              <div className="drawing-header">
                <h3>Draw something</h3>
                <div>
                  <button onClick={saveDrawing} className="toolbar-btn">Save</button>
                  <button onClick={cancelDrawing} className="toolbar-btn">Cancel</button>
                </div>
              </div>
              <div className="drawing-canvas">
                {/* Simple drawing canvas would go here */}
                <p>Drawing functionality would be implemented here</p>
              </div>
            </div>
          )}
            
            <textarea
              className="entry-editor"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your thoughts here..."
            />

            <div className="tags-container">
            <div className="tags-input">
              <input
                type="text"
                placeholder="Add a tag..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    addTag(e.target.value);
                    e.target.value = '';
                  }
                }}
              />
              <button onClick={() => {
                const input = document.querySelector('.tags-input input');
                if (input.value.trim()) {
                  addTag(input.value);
                  input.value = '';
                }
              }}>Add</button>
            </div>
            <div className="tags-list">
              {tags.map(tag => (
                <span key={tag} className="tag">
                  {tag}
                  <button onClick={() => removeTag(tag)}>×</button>
                </span>
              ))}
            </div>
          </div>
            
            <div className="editor-footer">
              <MoodSelector 
                selectedMood={mood} 
                onMoodChange={setMood} 
              />
              
              <button className="save-btn" onClick={saveEntry}>
                <i className="fas fa-save"></i> Save Entry
              </button>
            </div>
          </div>
          
          <AIPanel content={content} />
        </div>
        
        {notification && (
          <Notification 
            message={notification.message} 
            type={notification.type} 
            onClose={closeNotification} 
          />
        )}
        {showReminderModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Set Daily Reminder</h3>
            <p>Get reminded to write in your journal every day</p>
            
            <div className="reminder-time">
              <label>Remind me at:</label>
              <input 
                type="time" 
                value={reminderTime} 
                onChange={(e) => setReminderTime(e.target.value)} 
              />
            </div>
            
            {!hasNotificationPermission && (
              <div className="notification-permission">
                <p>You need to enable notifications for this feature</p>
                <button onClick={requestNotificationPermission}>
                  Enable Notifications
                </button>
              </div>
            )}
            
            <div className="modal-actions">
              <button onClick={() => setShowReminderModal(false)}>Cancel</button>
              <button onClick={setupDailyReminder} disabled={!hasNotificationPermission}>
                Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </ThemeProvider>
  );
};

export default App;


