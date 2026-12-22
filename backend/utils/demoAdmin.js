// The public demo admin can look at everything but cannot change anything.
export const isReadOnlyDemoAdmin = (user, demoEmail) =>
  Boolean(demoEmail) &&
  user.role === "admin" &&
  user.email.toLowerCase() === demoEmail.trim().toLowerCase();
