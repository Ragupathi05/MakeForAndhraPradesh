// Escalation job skeleton
const cron = require('node-cron');
const Complaint = require('./models/Complaint');
const { sendNotification } = require('./socket');

function startEscalationJob() {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    try {
      console.log('Escalation job running...');
      // Find complaints in 'Delayed' or 'In Progress' past a certain threshold
      const threshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days
      const overdue = await Complaint.find({ status: { $in: ['In Progress', 'Accepted'] }, updatedAt: { $lt: threshold } });
      for (const c of overdue) {
        // Simple escalation: append an escalation entry in statusHistory and notify admins
        c.statusHistory = c.statusHistory || [];
        c.statusHistory.push({ status: 'Escalated', message: 'Automatically escalated due to timeout', updatedAt: new Date() });
        await c.save();
        try {
          sendNotification('admins', { type: 'complaint-escalated', complaintId: c._id, message: 'Complaint auto-escalated' });
        } catch (e) {
          console.error('Failed to send escalation notification', e);
        }
      }
      console.log(`Escalation job processed ${overdue.length} complaints`);
    } catch (err) {
      console.error('Escalation job error', err);
    }
  });
}

module.exports = { startEscalationJob };
