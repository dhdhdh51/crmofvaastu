import { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Plus, 
  Trash2, 
  Edit2, 
  Layers, 
  Home, 
  BadgeDollarSign, 
  ArrowRight,
  TrendingUp,
  X
} from 'lucide-react';
import api from '../api/axios.js';
import useAuth from '../hooks/useAuth.js';
import Badge from '../components/Badge.jsx';
import Modal from '../components/Modal.jsx';
import Toast from '../components/Toast.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active expansions
  const [activeProject, setActiveProject] = useState(null);
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);

  // Modal triggers
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showEditProjectModal, setShowEditProjectModal] = useState(false);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [showEditUnitModal, setShowEditUnitModal] = useState(false);

  const [selectedUnit, setSelectedUnit] = useState(null);

  // Forms state: Project
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [builderName, setBuilderName] = useState('');
  const [location, setLocation] = useState('');
  const [projectStatus, setProjectStatus] = useState('Active');

  // Forms state: Unit
  const [unitNumber, setUnitNumber] = useState('');
  const [unitType, setUnitType] = useState('2BHK');
  const [price, setPrice] = useState('');
  const [unitStatus, setUnitStatus] = useState('Available');

  // Purging locks
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [unitToDelete, setUnitToDelete] = useState(null);

  // Toast Alerts
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const [unitTypes, setUnitTypes] = useState([]);
  const [selectedUnitType, setSelectedUnitType] = useState('All');

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
  };

  const loadProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data || []);
      loadUnitTypes();
    } catch (err) {
      triggerToast('Could not fetch projects list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadUnitTypes = async () => {
    try {
      const res = await api.get('/projects/unit-types');
      setUnitTypes(res.data || []);
    } catch (err) {
      console.error('Could not fetch unit types from API', err);
    }
  };

  useEffect(() => {
    loadProjects();
    loadUnitTypes();
  }, []);

  const clearProjectForm = () => {
    setName('');
    setDescription('');
    setBuilderName('');
    setLocation('');
    setProjectStatus('Active');
  };

  const clearUnitForm = () => {
    setUnitNumber('');
    setUnitType('2BHK');
    setPrice('');
    setUnitStatus('Available');
  };

  // Expand Project Units Panel
  const handleSelectProject = async (project) => {
    setActiveProject(project);
    setLoadingUnits(true);
    try {
      const res = await api.get(`/projects/${project.id}/units`);
      setUnits(res.data || []);
    } catch (err) {
      triggerToast('Error loading project inventory units', 'error');
    } finally {
      setLoadingUnits(false);
    }
  };

  // REGISTER PROJECT
  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!name || !builderName || !location) {
      triggerToast('Project name, builder and location details are required.', 'info');
      return;
    }

    try {
      await api.post('/projects', {
        name,
        description,
        builder_name: builderName,
        location,
        status: projectStatus
      });
      triggerToast('Project registered successfully.');
      setShowProjectModal(false);
      clearProjectForm();
      loadProjects();
    } catch (err) {
      triggerToast('Trouble adding project', 'error');
    }
  };

  // SAVE PROJECT AMENDMENTS
  const handleEditProject = (p) => {
    setName(p.name);
    setDescription(p.description || '');
    setBuilderName(p.builder_name);
    setLocation(p.location);
    setProjectStatus(p.status);
    setShowEditProjectModal(p);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    const pid = showEditProjectModal.id;
    if (!name || !builderName || !location || !pid) return;

    try {
      await api.put(`/projects/${pid}`, {
        name,
        description,
        builder_name: builderName,
        location,
        status: projectStatus
      });
      triggerToast('Project details modified.');
      setShowEditProjectModal(false);
      clearProjectForm();
      loadProjects();
    } catch (err) {
      triggerToast('Operation blocked', 'error');
    }
  };

  // PURGE PROJECT
  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      await api.delete(`/projects/${projectToDelete.id}`);
      triggerToast('Project deleted successfully.');
      setProjectToDelete(null);
      if (activeProject?.id === projectToDelete.id) {
        setActiveProject(null);
        setUnits([]);
      }
      loadProjects();
    } catch (err) {
      triggerToast('Error deleting project. Foreign locks exist.', 'error');
      setProjectToDelete(null);
    }
  };

  // REGISTER UNIT LOG
  const handleAddUnit = async (e) => {
    e.preventDefault();
    if (!unitNumber || !price || !activeProject) return;

    try {
      await api.post(`/projects/${activeProject.id}/units`, {
        unit_number: unitNumber,
        type: unitType,
        price: parseFloat(price),
        status: unitStatus
      });
      triggerToast('Properties inventory unit logged.');
      setShowUnitModal(false);
      clearUnitForm();
      handleSelectProject(activeProject); // reload units
      loadProjects(); // reload unit stats totals list
    } catch (err) {
      triggerToast('Error recording unit logs', 'error');
    }
  };

  // SAVE UNIT AMENDMENTS
  const handleOpenEditUnit = (unit) => {
    setSelectedUnit(unit);
    setUnitNumber(unit.unit_number);
    setUnitType(unit.type);
    setPrice(unit.price);
    setUnitStatus(unit.status);
    setShowEditUnitModal(true);
  };

  const handleUpdateUnit = async (e) => {
    e.preventDefault();
    if (!unitNumber || !price || !selectedUnit) return;

    try {
      await api.put(`/units/${selectedUnit.id}`, {
        unit_number: unitNumber,
        type: unitType,
        price: parseFloat(price),
        status: unitStatus
      });
      triggerToast('Unit inventories details modified.');
      setShowEditUnitModal(false);
      setSelectedUnit(null);
      clearUnitForm();
      handleSelectProject(activeProject); // reload units list
      loadProjects(); // reload dashboard stats
    } catch (err) {
      triggerToast('Operational block', 'error');
    }
  };

  // PURGE UNIT ITEM
  const handleDeleteUnit = async () => {
    if (!unitToDelete) return;
    try {
      await api.delete(`/units/${unitToDelete.id}`);
      triggerToast('Unit purged from inventory list.');
      setUnitToDelete(null);
      handleSelectProject(activeProject);
      loadProjects();
    } catch (err) {
      triggerToast('Operation forbidden', 'error');
    }
  };

  const isRoleAuthorized = user?.role_name === 'Super Admin' || user?.role_name === 'Admin' || user?.role_name === 'Manager';
  const isSAdmin = user?.role_name === 'Super Admin' || user?.role_name === 'Admin';

  if (loading) return <LoadingSpinner />;

  return (
    <div id="projects-view-body" class="space-y-8 animate-in fade-in duration-200">
      <Toast message={toastMsg} type={toastType} onClose={() => setToastMsg('')} />
      
      {/* Project Deletion Dialog */}
      {projectToDelete && (
        <ConfirmDialog
          title="Confirm project removal"
          message={`Are you sure you want to delete "${projectToDelete.name}"? This will terminate all nested units bookings and catalog logs permanently.`}
          onConfirm={handleDeleteProject}
          onCancel={() => setProjectToDelete(null)}
        />
      )}

      {/* Unit Deletion Dialog */}
      {unitToDelete && (
        <ConfirmDialog
          title="Confirm unit inventory exclusion"
          message={`Are you sure you want to delete unit "${unitToDelete.unit_number}" from project "${activeProject?.name}"?`}
          onConfirm={handleDeleteUnit}
          onCancel={() => setUnitToDelete(null)}
        />
      )}

      {/* Header section */}
      <div id="projects-header" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 select-none">
        <div>
          <h3 class="text-xl font-bold text-[#800000] uppercase tracking-wider select-none">Registered Realty Projects</h3>
          <p class="text-xs text-gray-400 font-semibold mt-1">Manage active listings and project unit inventories</p>
        </div>
        {isRoleAuthorized && (
          <button
            onClick={() => { clearProjectForm(); setShowProjectModal(true); }}
            class="px-4 py-2 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg transition-colors pointer flex items-center gap-1.5 shadow uppercase tracking-wider"
            id="register-new-proj-btn"
          >
            <Plus class="w-4 h-4" />
            <span>Register Project</span>
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div id="projects-filters-bar" class="bg-gray-50/50 border border-gray-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div class="flex items-center gap-3">
          <label htmlFor="unit-type-filter" class="text-xs font-bold uppercase tracking-wider select-none text-[#800000]">
            Filter by Unit Type:
          </label>
          <select
            id="unit-type-filter"
            value={selectedUnitType}
            onChange={(e) => setSelectedUnitType(e.target.value)}
            class="px-3.5 py-2 bg-white border border-gray-200 text-xs font-bold rounded-xl text-gray-700 outline-none focus:border-[#800000] transition-all min-w-[160px]"
          >
            <option value="All">All Unit Types</option>
            {unitTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        {selectedUnitType !== 'All' && (
          <div class="text-xs font-semibold text-gray-500">
            Showing projects containing <span class="text-[#800000] font-black">{selectedUnitType}</span> units
          </div>
        )}
      </div>

      {/* Grid of registered cards */}
      {(() => {
        const filteredProjects = selectedUnitType === 'All'
          ? projects
          : projects.filter(p => p.unit_types && p.unit_types.includes(selectedUnitType));

        if (filteredProjects.length === 0) {
          return (
            <div class="bg-white rounded-xl border border-gray-100 p-8 text-center shadow-md select-none">
              <p class="text-xs font-bold text-gray-400">No projects correspond to the selected unit type: <span class="text-[#800000] font-black">{selectedUnitType}</span></p>
            </div>
          );
        }

        return (
          <div id="projects-bento-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 select-none">
            {filteredProjects.map((p) => {
              const isSelected = activeProject?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => handleSelectProject(p)}
                  id={`project-card-${p.id}`}
                  class={`bg-white rounded-xl border p-5 flex flex-col justify-between shadow-custom relative transition-all cursor-pointer ${
                    isSelected 
                      ? 'ring-2 ring-[#800000] border-transparent scale-[1.01]' 
                      : 'hover:border-gray-300 border-gray-100 hover:scale-[1.005]'
                  }`}
                >
                  {/* Top Card elements details */}
                  <div class="space-y-3">
                    <div class="flex items-start justify-between">
                      <div class="flex items-center gap-2 text-[#800000]">
                        <Building2 class="w-5 h-5 shrink-0" />
                        <span class="text-xs font-bold uppercase tracking-widest">{p.builder_name}</span>
                      </div>
                      <Badge value={p.status} />
                    </div>

                    <div class="space-y-1">
                      <h4 class="font-extrabold text-base text-gray-900 tracking-tight">{p.name}</h4>
                      <p class="text-xs text-gray-400 font-medium line-clamp-2 h-8 leading-relaxed mt-1">{p.description || 'No project summary logged yet.'}</p>
                    </div>

                    <div class="flex items-center gap-1.5 text-[11px] text-gray-500 font-bold border-t border-gray-50 pt-2 pb-1">
                      <MapPin class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span class="truncate">{p.location}</span>
                    </div>
                  </div>

                  {/* Counts of Unit stats and Operations */}
                  <div class="mt-4 space-y-3.5 pt-3 border-t border-gray-50">
                    <div class="grid grid-cols-4 gap-1 text-center select-none font-bold">
                      <div class="text-[11px]">
                        <p class="text-gray-400">Total</p>
                        <p class="text-sm font-black text-slate-800 mt-0.5">{p.total_units || 0}</p>
                      </div>
                      <div class="text-[11px] text-emerald-600">
                        <p class="text-gray-400">Avail</p>
                        <p class="text-sm font-black text-emerald-600 mt-0.5">{p.available_units || 0}</p>
                      </div>
                      <div class="text-[11px] text-amber-600">
                        <p class="text-gray-400">Hold</p>
                        <p class="text-sm font-black text-amber-650 mt-0.5">{p.booked_units || 0}</p>
                      </div>
                      <div class="text-[11px] text-rose-600">
                        <p class="text-gray-400">Sold</p>
                        <p class="text-sm font-black text-rose-600 mt-0.5">{p.sold_units || 0}</p>
                      </div>
                    </div>

                    <div class="flex items-center justify-between text-xs font-bold select-none pt-1">
                      <span class="text-gray-400 hover:underline flex items-center gap-1 font-bold">
                        <span>Inspect inventory</span>
                        <ArrowRight class="w-3.5 h-3.5" />
                      </span>
                      
                      {isRoleAuthorized && (
                        <div class="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleEditProject(p); }}
                            class="p-1 px-1.5 border border-gray-200 text-gray-500 hover:bg-gray-100 rounded pointer"
                            title="Edit Project parameters"
                            id={`btn-edit-project-${p.id}`}
                          >
                            <Edit2 class="w-3.5 h-3.5" />
                          </button>
                          {isSAdmin && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setProjectToDelete(p); }}
                              class="p-1 px-1.5 border border-rose-100 text-rose-500 hover:bg-rose-50 rounded pointer"
                              title="Purge project completely"
                              id={`btn-delete-project-${p.id}`}
                            >
                              <Trash2 class="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* LOWER EXPAND UNITS LIST DRAWER PANEL */}
      {activeProject && (
        <div 
          id="project-units-panel"
          class="bg-white border border-gray-100 shadow-custom rounded-xl p-6 space-y-4 animate-in slide-in-from-bottom duration-300"
        >
          <div class="flex items-center justify-between border-b border-gray-50 pb-3">
            <div class="flex flex-wrap items-center gap-3">
              <Layers class="w-5 h-5 text-[#800000]" />
              <h4 class="font-extrabold text-gray-800 text-sm md:text-base uppercase tracking-wider">
                Project Catalog Listings: <span class="text-[#800000] italic">{activeProject.name}</span>
              </h4>
              <span class="text-xs font-bold text-gray-400 px-2 py-0.5 bg-gray-50 border border-gray-100 rounded-md uppercase">
                {units.length} Unit listings
              </span>
            </div>

            <div class="flex items-center gap-2 select-none">
              {isRoleAuthorized && (
                <button
                  onClick={() => { clearUnitForm(); setShowUnitModal(true); }}
                  class="px-3 py-1.5 bg-[#800000] hover:bg-[#680000] text-white text-xs font-bold rounded-lg flex items-center gap-1 pointer uppercase tracking-wider"
                  id="add-unit-inventory-btn"
                >
                  <Plus class="w-3.5 h-3.5" />
                  <span>Add Unit</span>
                </button>
              )}
              <button 
                onClick={() => { setActiveProject(null); setUnits([]); }}
                class="p-1 border border-gray-100 rounded text-gray-400 hover:text-gray-600 cursor-pointer"
                id="close-units-panel-btn"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Unit Listing Database grid */}
          {loadingUnits ? (
            <div class="p-12 text-center text-xs text-gray-400 font-bold">LOADING RESIDENTIAL INVENTORIES...</div>
          ) : units.length === 0 ? (
            <p class="text-gray-400 font-bold text-xs text-center p-12 bg-[#F8F6F3]/50 border border-dashed rounded-xl select-none">
              No units or flats recorded for this property layout yet. Click 'Add Unit' to log items.
            </p>
          ) : (
            <div class="overflow-x-auto w-full">
              <table class="w-full text-left text-xs text-gray-700 min-w-[600px] border-collapse font-medium">
                <thead>
                  <tr class="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold uppercase tracking-wide">
                    <th class="px-4 py-3">Flat/Plot Number</th>
                    <th class="px-4 py-3">Layout Type</th>
                    <th class="px-4 py-3">Base Price Advice</th>
                    <th class="px-4 py-3">Booking Status</th>
                    {isRoleAuthorized && <th class="px-4 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">
                  {units.map((unit) => (
                    <tr key={unit.id} class="hover:bg-gray-50/50 transition-colors">
                      <td class="px-4 py-3.5 font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <Home class="w-3.5 h-3.5 text-gray-400" />
                        <span>{unit.unit_number}</span>
                      </td>
                      <td class="px-4 py-3.5">
                        <span class="font-bold text-gray-600 px-2 py-0.5 bg-gray-100 rounded-md">
                          {unit.type}
                        </span>
                      </td>
                      <td class="px-4 py-3.5 font-extrabold text-slate-850">
                        Rs. {parseFloat(unit.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td class="px-4 py-3.5">
                        <Badge value={unit.status} />
                      </td>
                      
                      {isRoleAuthorized && (
                        <td class="px-4 py-3.5 text-right font-semibold">
                          <div class="inline-flex items-center gap-1 select-none">
                            <button
                              onClick={() => handleOpenEditUnit(unit)}
                              class="p-1 text-gray-400 hover:text-gray-700 bg-gray-50 rounded border cursor-pointer"
                              title="Edit price or status"
                              id={`btn-edit-unit-${unit.id}`}
                            >
                              <Edit2 class="w-3 h-3" />
                            </button>
                            {isSAdmin && (
                              <button
                                onClick={() => setUnitToDelete(unit)}
                                class="p-1 text-rose-500 hover:text-white hover:bg-rose-600 rounded border cursor-pointer border-transparent"
                                title="Exclude unit"
                                id={`btn-delete-unit-${unit.id}`}
                              >
                                <Trash2 class="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADD PROJECT MODAL DIALOG */}
      {showProjectModal && (
        <Modal title="Register Premium Project" onClose={() => setShowProjectModal(false)}>
          <form onSubmit={handleAddProject} class="space-y-4">
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Project Venture Name *</label>
              <input
                type="text" required
                value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Veda Heights Estates"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Builder Company Name *</label>
                <input
                  type="text" required
                  value={builderName} onChange={(e) => setBuilderName(e.target.value)}
                  placeholder="e.g. Vastu Buildcon"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Venture Status</label>
                <select
                  value={projectStatus} onChange={(e) => setProjectStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="Active">Active Development</option>
                  <option value="Inactive">Completed / Archived</option>
                </select>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Location Details *</label>
              <input
                type="text" required
                value={location} onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Sector 62, Noida, NCR Delhi"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              />
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Project Development Description</label>
              <textarea
                value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="List layouts configurations, structural highlights, amenities configurations..."
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowProjectModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-705 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Register Venture
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT PROJECT MODAL DIALOG */}
      {showEditProjectModal && (
        <Modal title={`Modify Venture details: ${showEditProjectModal.name}`} onClose={() => setShowEditProjectModal(false)}>
          <form onSubmit={handleUpdateProject} class="space-y-4">
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Venture Name *</label>
              <input
                type="text" required
                value={name} onChange={(e) => setName(e.target.value)}
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Builder Company Name *</label>
                <input
                  type="text" required
                  value={builderName} onChange={(e) => setBuilderName(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Venture Class status</label>
                <select
                  value={projectStatus} onChange={(e) => setProjectStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Completed</option>
                </select>
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Location description *</label>
              <input
                type="text" required
                value={location} onChange={(e) => setLocation(e.target.value)}
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              />
            </div>

            <div class="space-y-1">
              <label class="text-xs font-bold uppercase text-gray-400">Venture memo</label>
              <textarea
                value={description} onChange={(e) => setDescription(e.target.value)}
                rows="3"
                class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
              ></textarea>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowEditProjectModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Save Details
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ADD UNIT INVENTORY MODAL */}
      {showUnitModal && activeProject && (
        <Modal title={`Onboard Unit to '${activeProject.name}'`} onClose={() => setShowUnitModal(false)}>
          <form onSubmit={handleAddUnit} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Flat/Plot Number *</label>
                <input
                  type="text" required
                  value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)}
                  placeholder="e.g. A-402, Block V"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Layout Class Category</label>
                <select
                  value={unitType} onChange={(e) => setUnitType(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="2BHK">2BHK Standard</option>
                  <option value="3BHK">3BHK Premium</option>
                  <option value="Plot">Residential Plot</option>
                  <option value="Villa">Majestic Villa</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Price Target (Rupees INR) *</label>
                <input
                  type="number" required
                  value={price} onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 7500000"
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Initial Availability Status</label>
                <select
                  value={unitStatus} onChange={(e) => setUnitStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="Available">Available Listing</option>
                  <option value="Booked">Reserved/Advance deposit</option>
                  <option value="Sold">Sold / Registrar complete</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowUnitModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Log Listing
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT UNIT INVENTORY MODAL */}
      {showEditUnitModal && selectedUnit && (
        <Modal title={`Modify Listing Unit '${selectedUnit.unit_number}'`} onClose={() => setShowEditUnitModal(false)}>
          <form onSubmit={handleUpdateUnit} class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Unit Name/Code *</label>
                <input
                  type="text" required
                  value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-medium"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Layout Class Category</label>
                <select
                  value={unitType} onChange={(e) => setUnitType(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="2BHK">2BHK Standard</option>
                  <option value="3BHK">3BHK Premium</option>
                  <option value="Plot">Residential Plot</option>
                  <option value="Villa">Majestic Villa</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Price Target (Rupees INR) *</label>
                <input
                  type="number" required
                  value={price} onChange={(e) => setPrice(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-bold"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-bold uppercase text-gray-400">Booking Status</label>
                <select
                  value={unitStatus} onChange={(e) => setUnitStatus(e.target.value)}
                  class="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:border-[#800000] font-semibold"
                >
                  <option value="Available">Available Listing</option>
                  <option value="Booked">Reserved/Advance deposit</option>
                  <option value="Sold">Sold / Registrar complete</option>
                </select>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-2 select-none">
              <button
                type="button" onClick={() => setShowEditUnitModal(false)}
                class="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold cursor-pointer hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="px-5 py-2 bg-[#800000] text-white rounded-lg text-sm font-bold shadow cursor-pointer uppercase tracking-wider"
              >
                Save Listing details
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
