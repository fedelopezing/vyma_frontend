import {api} from "@/lib";

const getServices = async (name = '') => {
  try {
    const response = await api.get(`/services?name=${name}`);
    return response.data;

  } catch (error) {
    console.error(error);
  }
}

export {getServices}