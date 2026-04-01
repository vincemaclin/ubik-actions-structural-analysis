import * as fs from 'fs';

const GRAVITY = 9.81; // m/s^2

/**
 * Matrix format: { modeName: { dimensionName: value } }
 */
type MatrixData = Record<string, Record<string, number | null>>;

interface Inputs {
  mass_budget: MatrixData;
  safety_factor: number;
}

interface Outputs {
  force_budget: MatrixData;
  max_stress: number;
}

function analyze(massBudget: MatrixData, safetyFactor: number): Outputs {
  const forceBudget: MatrixData = {};
  let maxStress = 0;

  for (const [modeName, dimensions] of Object.entries(massBudget)) {
    forceBudget[modeName] = {};

    for (const [dimName, massValue] of Object.entries(dimensions)) {
      if (massValue == null) {
        forceBudget[modeName][dimName] = null;
        continue;
      }

      // Force = mass * gravity * safety_factor
      const force = massValue * GRAVITY * safetyFactor;
      forceBudget[modeName][dimName] = Math.round(force * 100) / 100;

      // Simplified stress = force / reference area (assume 1 m^2)
      const stress = force;
      if (stress > maxStress) {
        maxStress = stress;
      }

      console.log(`  ${modeName}/${dimName}: mass=${massValue}kg -> force=${force.toFixed(2)}N`);
    }
  }

  maxStress = Math.round(maxStress * 100) / 100;
  console.log(`\nMax stress: ${maxStress} Pa`);
  console.log(`Safety factor: ${safetyFactor}`);

  return {
    force_budget: forceBudget,
    max_stress: maxStress
  };
}

async function main() {
  try {
    const inputData = fs.readFileSync('/ubik/inputs.json', 'utf-8');
    const inputs: Inputs = JSON.parse(inputData);

    console.log('Mass budget matrix:');
    console.log(JSON.stringify(inputs.mass_budget, null, 2));
    console.log(`Safety factor: ${inputs.safety_factor}\n`);

    const outputs = analyze(inputs.mass_budget, inputs.safety_factor);

    console.log('\nForce budget matrix:');
    console.log(JSON.stringify(outputs.force_budget, null, 2));

    fs.writeFileSync('/ubik/out', JSON.stringify(outputs, null, 2));
    console.log('\nResults written to /ubik/out');
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
