const userModel = require('../models/userModel');
const taskModel = require('../models/taskModel');

const formatDateIcal = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
};

const getCalendarFeed = async (req, res) => {
  try {
    const { token } = req.params;
    
    // Remove .ics extension if present
    const cleanToken = token.replace('.ics', '');
    
    const user = await userModel.getUserByGcalToken(cleanToken);
    
    if (!user) {
      return res.status(404).send('Calendar feed not found or token invalid.');
    }
    
    const tasks = await taskModel.getTasksByUser(user.id);
    
    let icalStr = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TaskFlow//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:TaskFlow - ${user.name}`
    ];
    
    tasks.forEach(task => {
      // Only include tasks with a due date
      if (task.due_date && task.status !== 'completed') {
        const dtstart = formatDateIcal(task.due_date);
        
        // Let's assume all-day events if no specific time is supported, 
        // but since we have ISO dates, we just use dtstart
        if (dtstart) {
          icalStr.push('BEGIN:VEVENT');
          icalStr.push(`UID:task-${task.id}@taskflow.app`);
          icalStr.push(`DTSTAMP:${formatDateIcal(new Date())}`);
          icalStr.push(`DTSTART;VALUE=DATE:${dtstart.substring(0, 8)}`); // All day event
          icalStr.push(`SUMMARY:${task.title}`);
          if (task.description) {
            icalStr.push(`DESCRIPTION:${task.description.replace(/\n/g, '\\n')}`);
          }
          icalStr.push('STATUS:CONFIRMED');
          icalStr.push('END:VEVENT');
        }
      }
    });
    
    icalStr.push('END:VCALENDAR');
    
    res.set('Content-Type', 'text/calendar; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename="taskflow-${user.name.replace(/\s+/g, '-').toLowerCase()}.ics"`);
    res.send(icalStr.join('\r\n'));
    
  } catch (error) {
    console.error('Error generating calendar feed:', error);
    res.status(500).send('Internal Server Error generating calendar feed.');
  }
};

module.exports = {
  getCalendarFeed
};
