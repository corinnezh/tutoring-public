import { useNotifications } from '@/api/notifications';

/**
 * Example: Notify students when a new resource is added to their class
 */
export async function notifyNewResource(classId: string, resourceTitle: string) {  // CHANGED param name
  const { notifyClass } = useNotifications();
  
  await notifyClass(classId, {  // CHANGED param name
    title: 'New Resource Available',
    message: `A new resource "${resourceTitle}" has been added to your class.`
  });
}

/**
 * Example: Notify students when a new task is assigned
 */
export async function notifyNewTask(classId: string, taskTitle: string, dueDate: string) {
  const { notifyClass } = useNotifications();
  
  await notifyClass(classId, {
    title: 'New Task Assigned',
    message: `New task "${taskTitle}" is due on ${dueDate}.`
  });
}

/**
 * Example: Notify about class cancellation
 */
export async function notifyClassCancellation(classId: string, className: string, date: string) {
  const { notifyClass } = useNotifications();
  
  await notifyClass(classId, {
    title: 'Class Cancelled',
    message: `Your ${className} class scheduled for ${date} has been cancelled. You will be notified when it is rescheduled.`
  });
}

/**
 * Example: Notify about class rescheduling
 */
export async function notifyClassReschedule(
  classGroupId: string, 
  className: string, 
  oldDate: string, 
  newDate: string
) {
  const { notifyClass } = useNotifications();
  
  await notifyClass(classGroupId, {
    title: 'Class Rescheduled',
    message: `Your ${className} class has been moved from ${oldDate} to ${newDate}.`
  });
}