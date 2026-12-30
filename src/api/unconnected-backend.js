const fail = async () => {
  throw new Error("This site is not connected to its database yet.");
};

/** Production without a database: pages render, every read or write reports a clear error. */
export function createUnconnectedBackend() {
  const entity = { list: fail, filter: fail, get: fail, create: fail, update: fail, delete: fail };
  return {
    entities: new Proxy({}, { get: () => entity }),
    auth: {
      hasSession: () => false,
      me: fail,
      login: fail,
      loginWithProvider: fail,
      register: fail,
      verifyOtp: fail,
      resendOtp: fail,
      resetPasswordRequest: fail,
      resetPassword: fail,
      logout: async () => {},
    },
    storage: { uploadPublicFile: fail },
    sharedHomes: fail,
  };
}
