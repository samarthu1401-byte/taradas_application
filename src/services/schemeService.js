import { generateClient } from "aws-amplify/api";
import { getSchemes } from "../graphql/queries";

class SchemeService {
  constructor() {
    this.schemes = [];
  }

  async loadSchemes() {
    try {
      const client = generateClient();

      const response = await client.graphql({
        query: getSchemes,
      });
      //   console.log(response.data.getSchemes);

      this.schemes = (response.data.getSchemes || []).filter(
        (scheme) => scheme.is_active === true,
      );
      console.log(this.schemes);

      return this.schemes;
    } catch (error) {
      console.error("Failed to fetch schemes", error);
      throw error;
    }
  }

  getSchemes() {
    return this.schemes;
  }

  clear() {
    this.schemes = [];
  }
}

export default new SchemeService();
