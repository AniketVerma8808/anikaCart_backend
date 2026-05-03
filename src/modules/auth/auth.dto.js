export const userDTO = (user) => {
  return {
    id: user._id?.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
};
