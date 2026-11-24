// Roles removed: this wrapper used to hide/lock content by role.
// It now always shows its content to every logged-in user.
// eslint-disable-next-line no-unused-vars
const RestrictedRoles = ({ children, allowedRoles }) => {
  return <>{children}</>
}

export default RestrictedRoles
