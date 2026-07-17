import TaxonomyManager from "../../components/catalog/TaxonomyManager";
import { useSports, useCreateSport, useUpdateSport, useDeleteSport } from "../../hooks/useCatalog";

function buildPayload(values) {
  return { name: values.name, description: values.description || undefined };
}

function SportList() {
  return (
    <TaxonomyManager
      title="Sports"
      subtitle="Manage the sports products can be associated with"
      singular="Sport"
      plural="sports"
      useList={useSports}
      useCreate={useCreateSport}
      useUpdate={useUpdateSport}
      useDelete={useDeleteSport}
      buildPayload={buildPayload}
    />
  );
}

export default SportList;
