import { getTaskSummary } from "../services/dashboardService.js";

export async function getDashboardSummary(request, response) {
  const summary = await getTaskSummary(request.user._id);
  response.json({ summary });
}
