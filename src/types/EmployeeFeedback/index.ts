export interface IEmployeeFeedback {
  _id?: string;
  employeeId?: string;
  author?: string;
  period?: string;
  feedbackDate?: Date;
  feedbacks?: {
    name?: string;
  }[];
  actionPlan?: {
    strongPoints?: string;
    weakPoints?: string;
    actionPlan?: string;
    generalObservations?: string;
  };
  isActive?: boolean;
}
