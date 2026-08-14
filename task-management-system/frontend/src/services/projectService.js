import api from './api';

const getProjects = () => {
  return api.get('/projects');
};

const createProject = (projectData) => {
  return api.post('/projects', projectData);
};

const updateProject = (id, projectData) => {
  return api.put(`/projects/${id}`, projectData);
};

const deleteProject = (id) => {
  return api.delete(`/projects/${id}`);
};

const projectService = {
  getProjects,
  createProject,
  updateProject,
  deleteProject
};

export default projectService;
