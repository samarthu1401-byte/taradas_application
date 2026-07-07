import { generateClient } from "aws-amplify/api";
import { getCurrentUser } from "aws-amplify/auth";
import { getCustomerSchemes } from "../graphql/queries";

class UserSchemeService {

    constructor() {
        this.customerSchemes = [];
    }

    async loadCustomerSchemes() {

        try {

            const client = generateClient();

            const user = await getCurrentUser();

            const response = await client.graphql({

                query: getCustomerSchemes,

                variables: {
                    customerId: user.userId,
                },

            });

            this.customerSchemes =
                response.data.getCustomerSchemes || [];

            return this.customerSchemes;

        } catch (error) {

            console.error(
                "Failed to fetch customer schemes",
                error
            );

            throw error;

        }

    }

    getCustomerSchemes() {
        return this.customerSchemes;
    }

    getActiveSchemes() {
        return this.customerSchemes.filter(
            scheme => scheme.status === "ACTIVE"
        );
    }

    clear() {
        this.customerSchemes = [];
    }

}

export default new UserSchemeService();