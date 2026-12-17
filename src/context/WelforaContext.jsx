import { createContext, useContext, useMemo, useEffect, useCallback } from 'react';
import { ThemeProvider, useTheme } from './ThemeContext';
import { NotificationProvider, useNotification } from './NotificationContext';
import { useWelforaStore } from '../store/useWelforaStore';
import { assessSchemeFit } from '../utils/schemeUtils';
import { useDeadlineItems } from '../hooks/useDeadlineItems';
import { schemes as defaultSchemes } from '../data/schemes';

const WelforaContext = createContext(null);

function WelforaFacadeInner({ children }) {
  const { dark, setDark, toggleTheme } = useTheme();
  const {
    toast,
    toastType,
    notify,
    notifications,
    setNotifications,
    visibleNotifications,
    reminderPreferences,
    setReminderPreferences,
    dismissNotification,
    dismissAllNotifications,
    restoreNotifications,
  } = useNotification();

  const apiSchemes = useWelforaStore(s => s.apiSchemes);
  const apiLoading = useWelforaStore(s => s.apiLoading);
  const apiError = useWelforaStore(s => s.apiError);
  const loadSchemes = useWelforaStore(s => s.loadSchemes);
  const simulateApiError = useWelforaStore(s => s.simulateApiError);

  const profileName = useWelforaStore(s => s.profileName);
  const setProfileName = useWelforaStore(s => s.setProfileName);
  const authSession = useWelforaStore(s => s.authSession);
  const setAuthSession = useWelforaStore(s => s.setAuthSession);
  const eligibility = useWelforaStore(s => s.eligibility);
  const setEligibility = useWelforaStore(s => s.setEligibility);
  const additionalProfile = useWelforaStore(s => s.additionalProfile);
  const setAdditionalProfile = useWelforaStore(s => s.setAdditionalProfile);

  const saved = useWelforaStore(s => s.saved);
  const applied = useWelforaStore(s => s.applied);
  const applicationStatuses = useWelforaStore(s => s.applicationStatuses);
  const documentChecks = useWelforaStore(s => s.documentChecks);
  const applicationNotes = useWelforaStore(s => s.applicationNotes);
  const toggleSave = useWelforaStore(s => s.toggleSave);
  const applyScheme = useWelforaStore(s => s.applyScheme);
  const removeApplication = useWelforaStore(s => s.removeApplication);
  const updateApplicationStatus = useWelforaStore(s => s.updateApplicationStatus);
  const toggleDocumentCheck = useWelforaStore(s => s.toggleDocumentCheck);
  const saveApplicationNote = useWelforaStore(s => s.saveApplicationNote);

  const exploreQuery = useWelforaStore(s => s.exploreQuery);
  const setExploreQuery = useWelforaStore(s => s.setExploreQuery);
  const exploreCategory = useWelforaStore(s => s.exploreCategory);
  const setExploreCategory = useWelforaStore(s => s.setExploreCategory);
  const exploreState = useWelforaStore(s => s.exploreState);
  const setExploreState = useWelforaStore(s => s.setExploreState);
  const selectedScheme = useWelforaStore(s => s.selectedScheme);
  const setSelectedScheme = useWelforaStore(s => s.setSelectedScheme);
  const loadScenario = useWelforaStore(s => s.loadScenario);

  useEffect(() => {
    loadSchemes();
  }, [loadSchemes]);

  const schemes = useMemo(() => {
    return apiSchemes && apiSchemes.length > 0 ? apiSchemes : defaultSchemes;
  }, [apiSchemes]);

  const assessedSchemes = useMemo(() => {
    return schemes.map(s => ({
      ...s,
      fit: assessSchemeFit(s, eligibility),
    }));
  }, [schemes, eligibility]);

  const deadlineItems = useDeadlineItems(schemes);

  const handleToggleSave = useCallback((id) => {
    const isNowSaved = toggleSave(id);
    notify(
      isNowSaved ? 'Scheme saved successfully' : 'Scheme removed from saved schemes',
      isNowSaved ? 'success' : 'info'
    );
  }, [toggleSave, notify]);

  const handleApplyScheme = useCallback((id) => {
    applyScheme(id);
    notify('Added to your application tracker');
  }, [applyScheme, notify]);

  const handleRemoveApplication = useCallback((id) => {
    removeApplication(id);
    notify('Application removed from tracker');
  }, [removeApplication, notify]);

  const handleSaveApplicationNote = useCallback((id, note) => {
    saveApplicationNote(id, note);
    notify('Application note saved on this device');
  }, [saveApplicationNote, notify]);

  const handleLoadScenario = useCallback((scenarioType) => {
    loadScenario(scenarioType);
    if (scenarioType === 'student') notify('Student demo scenario loaded');
    else if (scenarioType === 'clean') notify('Clean demo scenario loaded');
    else notify('Demo data reset to default');
  }, [loadScenario, notify]);

  const handleSimulateApiError = useCallback(() => {
    simulateApiError();
    notify('Simulated API error triggered', 'error');
  }, [simulateApiError, notify]);

  const value = useMemo(() => ({
    dark,
    setDark,
    toggleTheme,
    profileName,
    setProfileName,
    authSession,
    setAuthSession,
    eligibility,
    setEligibility,
    additionalProfile,
    setAdditionalProfile,
    schemes,
    assessedSchemes,
    deadlineItems,
    apiLoading,
    apiError,
    loadSchemes,
    simulateApiError: handleSimulateApiError,
    saved,
    applied,
    applicationStatuses,
    documentChecks,
    applicationNotes,
    toggleSave: handleToggleSave,
    applyScheme: handleApplyScheme,
    removeApplication: handleRemoveApplication,
    updateApplicationStatus,
    toggleDocumentCheck,
    saveApplicationNote: handleSaveApplicationNote,
    exploreQuery,
    setExploreQuery,
    exploreCategory,
    setExploreCategory,
    exploreState,
    setExploreState,
    selectedScheme,
    setSelectedScheme,
    toast,
    toastType,
    notify,
    notifications,
    setNotifications,
    visibleNotifications,
    reminderPreferences,
    setReminderPreferences,
    dismissNotification,
    dismissAllNotifications,
    restoreNotifications,
    loadScenario: handleLoadScenario,
  }), [
    dark,
    setDark,
    toggleTheme,
    profileName,
    setProfileName,
    authSession,
    setAuthSession,
    eligibility,
    setEligibility,
    additionalProfile,
    setAdditionalProfile,
    schemes,
    assessedSchemes,
    deadlineItems,
    apiLoading,
    apiError,
    loadSchemes,
    handleSimulateApiError,
    saved,
    applied,
    applicationStatuses,
    documentChecks,
    applicationNotes,
    handleToggleSave,
    handleApplyScheme,
    handleRemoveApplication,
    updateApplicationStatus,
    toggleDocumentCheck,
    handleSaveApplicationNote,
    exploreQuery,
    setExploreQuery,
    exploreCategory,
    setExploreCategory,
    exploreState,
    setExploreState,
    selectedScheme,
    setSelectedScheme,
    toast,
    toastType,
    notify,
    notifications,
    setNotifications,
    visibleNotifications,
    reminderPreferences,
    setReminderPreferences,
    dismissNotification,
    dismissAllNotifications,
    restoreNotifications,
    handleLoadScenario,
  ]);

  return (
    <WelforaContext.Provider value={value}>
      {children}
    </WelforaContext.Provider>
  );
}

export function WelforaProvider({ children }) {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <WelforaFacadeInner>
          {children}
        </WelforaFacadeInner>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export function useWelfora() {
  const context = useContext(WelforaContext);
  if (!context) {
    throw new Error('useWelfora must be used within WelforaProvider');
  }
  return context;
}
