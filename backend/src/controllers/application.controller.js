import * as applicationService from '../services/application.service.js';

export async function list(req, res) {
  const result = await applicationService.listApplications(req.user._id, req.validatedQuery);
  res.json(result);
}

export async function stats(req, res) {
  const result = await applicationService.getStats(req.user._id);
  res.json(result);
}

export async function getOne(req, res) {
  const application = await applicationService.getApplication(req.user._id, req.params.id);
  res.json(application);
}

export async function create(req, res) {
  const application = await applicationService.createApplication(req.user._id, req.body);
  res.status(201).json(application);
}

export async function update(req, res) {
  const application = await applicationService.updateApplication(
    req.user._id,
    req.params.id,
    req.body,
  );
  res.json(application);
}

export async function remove(req, res) {
  await applicationService.deleteApplication(req.user._id, req.params.id);
  res.status(204).end();
}
