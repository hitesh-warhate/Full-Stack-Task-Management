const projectModel = require('../models/projectModel');

const createProject = async (req, res) => {
  try {
    const project = await projectModel.createProject(req.body, req.user.id);
    res.status(201).json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ message: 'Server error creating project' });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await projectModel.getProjectsByUser(req.user.id);
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Server error fetching projects' });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await projectModel.updateProject(req.params.id, req.user.id, req.body);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ message: 'Server error updating project' });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await projectModel.deleteProject(req.params.id, req.user.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ message: 'Server error deleting project' });
  }
};

module.exports = {
  createProject,
  getProjects,
  updateProject,
  deleteProject
};
