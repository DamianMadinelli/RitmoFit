import "dotenv/config";

export default ({ config }) => {
  const base = process.env.BASE_URL;
  return {
    ...config,
    android: {
      package: process.env.ANDROID_PACKAGE,
    },
    extra: {
      BASE_URL: base,
      eas: {
        projectId: process.env.EAS_PROJECT_ID,
      },
    },
  };
};
