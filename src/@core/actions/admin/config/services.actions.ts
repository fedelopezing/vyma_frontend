import { api } from "@/lib";

const getServices = async (searchTerm = "") => {
  try {
    const response = await api.get(`/services?name=${searchTerm}`);
    return response.data;
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
};

export { getServices };
