import TaxonomyManager from "../../components/catalog/TaxonomyManager";
import {
  useFitnessGoals,
  useCreateFitnessGoal,
  useUpdateFitnessGoal,
  useDeleteFitnessGoal,
} from "../../hooks/useCatalog";

function buildPayload(values) {
  return { name: values.name, description: values.description || undefined };
}

function FitnessGoalList() {
  return (
    <TaxonomyManager
      title="Fitness Goals"
      subtitle="Manage the fitness goals products can be associated with"
      singular="Fitness Goal"
      plural="fitness goals"
      useList={useFitnessGoals}
      useCreate={useCreateFitnessGoal}
      useUpdate={useUpdateFitnessGoal}
      useDelete={useDeleteFitnessGoal}
      buildPayload={buildPayload}
    />
  );
}

export default FitnessGoalList;
