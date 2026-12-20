import redis from "../config/redis.js";

export const getCache = async (key: string) : Promise<string | null>=>{
    return await redis.get(key);
}

export const setCache = async (key: string , value: string , ttl: number): Promise<void>=>{
    await redis.set(key , value , {EX: ttl})

    }