import { useCallback, useEffect, useState } from 'react';
import {
  createWorkshop,
  deleteWorkshop,
  fetchWorkshops,
  getErrorMessage,
  registerStudent,
} from './api.js';
import ToastBanner from './components/ToastBanner.jsx';
import WorkshopForm from './components/WorkshopForm.jsx';
import RegistrationForm from './components/RegistrationForm.jsx';
import WorkshopList from './components/WorkshopList.jsx';
import RegistrationsModal from './components/RegistrationsModal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

export default function App() {
  const [workshops, setWorkshops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState('');
  const [viewingWorkshop, setViewingWorkshop] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const loadWorkshops = useCallback(async () => {
    try {
      const list = await fetchWorkshops();
      setWorkshops(list);
      setSelectedWorkshopId((currentId) => {
        if (currentId && list.some((w) => w._id === currentId)) {
          return currentId;
        }
        const firstOpen = list.find((w) => w.availableSeats > 0) || list[0];
        return firstOpen ? firstOpen._id : '';
      });
    } catch (err) {
      addToast('error', getErrorMessage(err, 'Failed to load workshops.'));
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadWorkshops();
  }, [loadWorkshops]);

  async function handleCreateWorkshop(payload) {
    try {
      const res = await createWorkshop(payload);
      addToast('success', res.message || 'Workshop created successfully.');
      await loadWorkshops();
      if (res.data?._id) {
        setSelectedWorkshopId(res.data._id);
      }
      return true;
    } catch (err) {
      addToast('error', getErrorMessage(err, 'Failed to create workshop.'));
      return false;
    }
  }

  async function handleRegisterStudent(workshopId, payload) {
    try {
      const res = await registerStudent(workshopId, payload);
      addToast('success', res.message || 'Student registered successfully.');
      await loadWorkshops();
      return true;
    } catch (err) {
      addToast('error', getErrorMessage(err, 'Failed to register student.'));
      await loadWorkshops();
      return false;
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteWorkshop(deleteTarget._id);
      addToast('success', res.message || 'Workshop deleted successfully.');
      if (viewingWorkshop?._id === deleteTarget._id) {
        setViewingWorkshop(null);
      }
      setDeleteTarget(null);
      await loadWorkshops();
    } catch (err) {
      addToast('error', getErrorMessage(err, 'Failed to delete workshop.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="app">
      <ToastBanner toasts={toasts} onDismiss={dismissToast} />

      <header className="app-header">
        <div className="container">
          <h1>Student Skill &amp; Workshop Registration</h1>
          <p>
            Manage skill workshops, monitor real-time seat availability, and register students
            safely.
          </p>
        </div>
      </header>

      <main className="container main-content">
        <div className="forms-grid">
          <WorkshopForm onCreateWorkshop={handleCreateWorkshop} />
          <RegistrationForm
            workshops={workshops}
            selectedWorkshopId={selectedWorkshopId}
            onSelectWorkshop={setSelectedWorkshopId}
            onRegisterStudent={handleRegisterStudent}
          />
        </div>

        <WorkshopList
          workshops={workshops}
          isLoading={isLoading}
          selectedWorkshopId={selectedWorkshopId}
          onSelectWorkshop={setSelectedWorkshopId}
          onViewRegistrations={setViewingWorkshop}
          onRequestDelete={setDeleteTarget}
        />
      </main>

      <RegistrationsModal
        workshop={viewingWorkshop}
        onClose={() => setViewingWorkshop(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Workshop"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.workshopName}"? This will also remove all ${
                deleteTarget.registeredCount ?? deleteTarget.registrations?.length ?? 0
              } associated student registration(s).`
            : ''
        }
        confirmLabel="Delete Workshop"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
