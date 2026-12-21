import User, { UserStatus } from "@/models/entities/User";

/**
 * Builds a valid active user; pass only the fields that matter to the test.
 */
const buildUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  username: "jane.doe",
  email: "jane.doe@example.com",
  firstName: "Jane",
  lastName: "Doe",
  lockoutEnabled: false,
  accessFailedCount: 0,
  status: UserStatus.Active,
  roles: [],
  policies: [],
  emailConfirmed: true,
  redirectEmailEnabled: false,
  twoFactorEnabled: false,
  isDeleted: false,
  ...overrides,
});

export default buildUser;
