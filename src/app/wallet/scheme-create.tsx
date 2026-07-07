import { useLocalSearchParams } from "expo-router";
import CreateSchemeScreen from "../../screens/CreateSchemeScreen"; // Adjust path

export default function SchemeCreateRoute() {
  const { scheme } = useLocalSearchParams();
  const schemeData = JSON.parse(scheme as string);

  return <CreateSchemeScreen schemeData={schemeData} />;
}