import { generateClient } from "aws-amplify/api";
import { getSchemes } from "../graphql/queries";

export interface Scheme {
  _id: string;
  scheme_name: string;
  scheme_type: string;
  description: string;
  key_features: string[];
  installment_amount: number;
  total_installments: number;
  duration_months: number;
  is_active: boolean;
}

class SchemeService {
  private schemes: Scheme[] = [];

  async loadSchemes(): Promise<Scheme[]> {
    const client = generateClient();
    const response = await client.graphql({ query: getSchemes }) as { data: { getSchemes?: Scheme[] } };
    this.schemes = (response.data.getSchemes || [])
      .filter((scheme) => scheme.is_active)
      .map((scheme) => ({
        ...scheme,
        description: scheme.description || "",
        key_features: scheme.key_features || [],
        duration_months: scheme.duration_months || 0,
      }));
    return this.schemes;
  }

  getSchemes() { return this.schemes; }
  clear() { this.schemes = []; }
}

export default new SchemeService();
