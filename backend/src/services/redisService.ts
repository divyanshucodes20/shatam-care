import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.error('Redis Client Error:', err));
redisClient.on('connect', () => console.log('Redis Client Connected'));

export const connectRedis = async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error('Redis connection error:', error);
    process.exit(1);
  }
};

// Generic cache operations
export const setCache = async (key: string, value: any, expiryInSeconds = 3600) => {
  try {
    await redisClient.set(key, JSON.stringify(value), {
      EX: expiryInSeconds
    });
  } catch (error) {
    console.error('Error setting cache:', error);
  }
};

export const getCache = async (key: string) => {
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting cache:', error);
    return null;
  }
};

export const deleteCache = async (key: string) => {
  try {
    await redisClient.del(key);
  } catch (error) {
    console.error('Error deleting cache:', error);
  }
};

// User cache operations
export const getUserCacheKey = (userId: string) => `user:${userId}`;
export const setUserCache = async (userId: string, userData: any) => {
  await setCache(getUserCacheKey(userId), userData);
};
export const getUserCache = async (userId: string) => {
  return await getCache(getUserCacheKey(userId));
};
export const deleteUserCache = async (userId: string) => {
  await deleteCache(getUserCacheKey(userId));
};

// Caregiver cache operations
export const getCaregiverCacheKey = (userId: string) => `caregiver:${userId}`;
export const setCaregiverCache = async (userId: string, caregiverData: any) => {
  await setCache(getCaregiverCacheKey(userId), caregiverData);
};
export const getCaregiverCache = async (userId: string) => {
  return await getCache(getCaregiverCacheKey(userId));
};
export const deleteCaregiverCache = async (userId: string) => {
  await deleteCache(getCaregiverCacheKey(userId));
};

// CareSeeker cache operations
export const getCareSeekerCacheKey = (userId: string) => `careseeker:${userId}`;
export const setCareSeekerCache = async (userId: string, careSeekerData: any) => {
  await setCache(getCareSeekerCacheKey(userId), careSeekerData);
};
export const getCareSeekerCache = async (userId: string) => {
  return await getCache(getCareSeekerCacheKey(userId));
};
export const deleteCareSeekerCache = async (userId: string) => {
  await deleteCache(getCareSeekerCacheKey(userId));
};

// Job cache operations
export const getJobCacheKey = (jobId: string) => `job:${jobId}`;
export const setJobCache = async (jobId: string, jobData: any) => {
  await setCache(getJobCacheKey(jobId), jobData);
};
export const getJobCache = async (jobId: string) => {
  return await getCache(getJobCacheKey(jobId));
};
export const deleteJobCache = async (jobId: string) => {
  await deleteCache(getJobCacheKey(jobId));
};

// Clear all cache for a user
export const clearUserRelatedCache = async (userId: string) => {
  await Promise.all([
    deleteUserCache(userId),
    deleteCaregiverCache(userId),
    deleteCareSeekerCache(userId)
  ]);
}; 