# Evaluering

Denne evaluering er mine forløbige tanker om dette projekt, og om hvordan jeg har løst opgaven. Mine endelige konklusioner vil blive præsenteret i eksamensrapporten, når jeg har haft mere tid til at fordybe mig i, og analyseret mit arbejde nærmere. Dvs. der kan være ting jeg i første omgang har overset her, eller som jeg senere bliver klogere på.

## Problemformulering

Projektet går ud på at finde de mest optimale sammensatte teams til projekter, ud fra en liste af medarbejdere og deres individuelle kompetencer.

Man skal kunne indtaste en række nødvendige komptencer for et givent projekt, hvorefter funktionen skal kunne finde frem til teams af folk, der tilsammen dækker de påkrævede kompetencer.

Det er et krav, at teamet skal være så minimale som muligt, dvs. der må ikke være unødvendigt mange medarbejdere på et team, som dækker de samme kompetencer.

For overskuelighedens skyld er kompetencerne i dette projekt repræsenteret som A, B, C, D, E, F og G.

## Powerset funktionen

Ved at oprette et powerset af medarbejderne og deres kompetencer, kan man finde alle de mulige sammensætninger af mennesker, og derefter sortere på hvilke teams der dækker de påkrævede kompetencer, og hvilke der er minimale.

Det er vigtigt at funktionen ikke laver de samme kombinationer i forskellig rækkefølge fx. `[Anna, Bent]` og `[Bent, Anna]`, da det er set og ikke permutationer der skal findes. Et powerset består i definitionen også kun af set, ikke af sekvenser.

```jsx
function powerSet(items) {
  const result = [];
  const n = items.length;

  for (let mask = 0; mask < Math.pow(2, n); mask++) {
    debugger;
    const subset = [];

    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        subset.push(items[i]);
      }
    }
    result.push(subset);
  }
  return result;
}
```

Selve `powerSet()` funktionen benytter bit-masking, for at optimere på hastighed og memory-forbrug, da bit operationerne blandt andet er meget hurtige CPU-operationer, sammenlignet med eksempelvis en rekursiv funktion som er mere hukkommelseskrævende på stack’en, og langsommere fordi den skal kopiere arrays.

Det er en måde at benytte sig af computerens evne til at oversætte decimaler til bits, og dermed skabe en slags simpel tælle-struktur, hvor medarbejderne repræsenteres af bits, og enten er til stede eller ikke til stede i en sammensætning.

Den ydre løkke tæller fra 0 til 2^n - 1, hvilket giver alle mulige bit-kombinationer.

Den indre løkke tjekker for hver maske, hvert bit ved hjælp af `mask & (1 << i)` . Left shift operatoren skifter tallet 1 `i`-pladser til venstre. Bitwise AND `&` operatoren tjekker om det `i`'te bit er sat i masken. Hvis sandt, inkluderes elementet på position `i`.

På denne måde genereres alle 2^n mulige delmængder automatisk ved at tælle igennem alle binære kombinationer.

```jsx
export function findGroupsPowerSet(employees, requiredSkills) {
  const employeeKeys = Array.from(employees.keys());
  const results = [];

  for (const group of powerSet(employeeKeys)) {
    if (group.length === 0) continue;
    if (
      isSufficient(group, employees, requiredSkills) &&
      isMinimal(group, employees, requiredSkills)
    ) {
      results.push(group);
    }
  }
  return results;
}
```

`findGroupsPowerSet(employees, requiredSkills)` sorterer derefter de grupper ud af powersettet som er både tilstrækkelige til at dække kompetencerne, og minimale. Den benytter sig af disse to hjælpe-metoder:

```jsx
export function isSufficient(group, employees, requiredSkills) {
  const coveredSkills = new Set();
  for (const emp of group) {
    for (const skill of employees.get(emp)) {
      coveredSkills.add(skill);
    }
  }
  for (const skill of requiredSkills) {
    if (!coveredSkills.has(skill)) return false;
  }
  return true;
}

export function isMinimal(group, employees, requiredSkills) {
  for (const emp of group) {
    const withoutEmp = group.filter((e) => e !== emp);
    if (isSufficient(withoutEmp, employees, requiredSkills)) {
      return false;
    }
  }
  return true;
}
```

### Fordelene ved powerset funktionen

Funktionen er let at læse og vedligeholde, og nemmere at debugge end en rekursiv funktion, hvor fx state og data kan være svært at gennemskue. Den er desuden forudsigelig i execution time.

### Ulemperne ved powerset funktionen

Et powersets størrelse vokser eksponentielt, med antallet af medarbejdere. Matematisk vil det sige at der er 2^n mulige kombinationer, hvor n antal medarbejdere og 2 repræsenterer de to mulige valg for hver kombination: tilføj, eller tilføj ikke til teamet.

Det vil sige, at det ikke er et problem når der kun er 4 medarbejdere, da 2^4 = 16 kombinationer. Men hvis der til sammenligning er bare 30 medarbejdere er der 2^30 mulige kombinationer = 1.073.741.824.

Det største problem med denne tilgang er, at den generer og undersøger en masse utilstrækkelige kombinationer, som kunne være undgået hvis man havde skåret flere muligheder af løbende i processen. Det gør at den både er langsommere, og bruger meget mere memory, end DFS-funktionen, som er beskrevet i næste afsnit.

## Depth-First Search funktionen

DFS-funktionen er en rekursiv funktion. Funktionen bruger backtracking til at opbygge grupper af medarbejdere trinvis. I stedet for at generere _alle_ mulige kombinationer som powerset-metoden, udforsker den kun lovende veje og "bakker ud" når en vej ikke fører til en løsning. Funktionen "beskærer" altså søgetræet ved at stoppe når alle skills er dækket, fordi det ikke gør en sammensætning mere fuldent, at tilføje flere medarbejdere til den, når alle kompetencer er dækket ind.

Den har 3 parametre:

`group`: Den aktuelle gruppe af medarbejdere, der opbygges

`coveredSkills`: De skills, der er dækket af gruppen indtil videre

`startIdx`: Hvilket index i medarbejder-listen der skal startes fra. Sikrer at funktionen kun kigger "fremad" i medarbejder-listen. Dette forhindrer at generere samme gruppe flere gange (fx både [A,B] og [B,A]).

```jsx
import { isMinimal } from "./helpers.js";

export function findGroupsBacktracking(employees, requiredSkills) {
  const employeeKeys = Array.from(employees.keys());
  const results = [];

  function backtrack(group, coveredSkills, startIdx) {
    const allCovered = [...requiredSkills].every((s) => coveredSkills.has(s));

    if (allCovered) {
      if (isMinimal(group, employees, requiredSkills)) {
        results.push([...group]);
      }
      return;
    }

    for (let i = startIdx; i < employeeKeys.length; i++) {
      const emp = employeeKeys[i];
      const empSkills = employees.get(emp);

      group.push(emp);
      const newCovered = new Set(coveredSkills);
      for (const skill of empSkills) {
        newCovered.add(skill);
      }

      backtrack(group, newCovered, i + 1);
      group.pop();
    }
  }

  backtrack([], new Set(), 0);
  return results;
}
```

### Fordelene ved DFS

Der er mange fordele ved en DFS i forhold til Powerset-funktionen. For det første opnår man både en hurtigere hastighed og meget mindre memory-forbrug, ved den naturlige tidlige beskæring som sker undervejs.

### Ulemperne ved DFS

Den samlede O-notation for DFS funktionen er i virkeligheden den samme som ved Powerset funktionen (eksponentielt: O^2), fordi der altid skal tages højde for worst case scenariet, når O-notation bestemmes. DFS-funktionen har bare meget større sandssynlighed for ikke at behøve at gennemgå alle de mulige kombinationer, og afslutte tidligt, hvor powersettet tjekker alle mulige kombinationer uanset hvad.

Koden er mere kompleks at læse og forstå, og sværere at debugge.

Performance varierer med datastruktur?

Recursion overhead: Når datasettet når op på 30 medarbejdere er der risiko for at ramme rekursions-overhead’et på JavaScripts runtime miljø. Det vil sige, at den ligesom Powerset funktionen også er upraktisk ved større datasæt.

### Hvorfor breadth-first search ikke er et godt valg

En BFS tilgang vil generere alle mulige subsets ligesom powerset-tilgangen, da den “tidlige beskæring ikke er mulig ved denne tilgang- Man kan nemlig ikke backtrack’e på samme måde når man har fundet en tilstrækkelig gruppe, og stoppe med at udforske grenen yderligere. Ved at søge på bredden af træet, hurtigt vil skabe en stack som er meget stor, hvor stack’ens størrelse ved en DFS tilgang maksimalt vil indeholde ligeså mange elementer som træets højde.

## Konklusion

DFS er på flere parametre bedre end powerset funktionen, men den har stadig performance problemer når datasættet når over en vis størrelse.

### Benchmark-testresultater

```jsx
============================================================
BENCHMARK: Very Small Dataset
Employees: 8, Skills: 5, Skills/Employee: 2, Required: 3
============================================================

Power Set:      0.36ms (0 groups)
Backtracking:   0.19ms (0 groups)
Speedup:        1.86x
Winner:         Backtracking

============================================================
BENCHMARK: Small Dataset
Employees: 12, Skills: 6, Skills/Employee: 3, Required: 4
============================================================

Power Set:      8.43ms (32 groups)
Backtracking:   1.44ms (32 groups)
Speedup:        5.84x
Winner:         Backtracking

============================================================
BENCHMARK: Medium Dataset
Employees: 15, Skills: 8, Skills/Employee: 3, Required: 5
============================================================

Power Set:      64.85ms (93 groups)
Backtracking:   4.85ms (93 groups)
Speedup:        13.36x
Winner:         Backtracking

============================================================
BENCHMARK: Medium-Large Dataset
Employees: 18, Skills: 10, Skills/Employee: 4, Required: 6
============================================================

Power Set:      647.08ms (163 groups)
Backtracking:   19.09ms (163 groups)
Speedup:        33.90x
Winner:         Backtracking

============================================================
BENCHMARK: Small Sufficient Groups Scenario
Employees: 15, Skills: 6, Skills/Employee: 4, Required: 3
============================================================

Power Set:      49.92ms (33 groups)
Backtracking:   0.25ms (33 groups)
Speedup:        200.03x
Winner:         Backtracking

============================================================
BENCHMARK: Large Sufficient Groups Scenario
Employees: 12, Skills: 10, Skills/Employee: 2, Required: 8
============================================================

Power Set:      7.33ms (9 groups)
Backtracking:   1.24ms (9 groups)
Speedup:        5.90x
Winner:         Backtracking

============================================================
SUMMARY TABLE
============================================================
Employees | Power Set | Backtrack | Speedup | Winner
------------------------------------------------------------
8         | 0.36      | 0.19      | 1.86   x | Backtracking
12        | 8.43      | 1.44      | 5.84   x | Backtracking
15        | 64.85     | 4.85      | 13.36  x | Backtracking
18        | 647.08    | 19.09     | 33.90  x | Backtracking
15        | 49.92     | 0.25      | 200.03 x | Backtracking
12        | 7.33      | 1.24      | 5.90   x | Backtracking

============================================================
CONCLUSIONS
============================================================

Average Speedup: 43.48x
Backtracking won 6/6 tests
```

### Overvejelser om fremtidige implementationer

Inden jeg gik i gang med projektet havde jeg på baggrund af min research faktisk forventet at powerset-funktionen ville være hurtigere til mindre dataset end DFS, men det viste sig ikke at være tilfældet. Derfor var min oprindelige plan at lave et interface inspireret af Strategy Pattern, hvor powerset funktionen blev brugt til mindre dataset, men blev udskiftet med DFS funktionen ved større dataset. Min plan var at påvise med microbenchmark-tests ved hvilken størrelse dataset at dette tipping point blev nået, hvor DFS overhalede Powerset-funktionen i wall-clock-time, og på baggrund af den data bestemme hvornår hvilken funktion blev kørt.

Jeg har overvejet om Powerset funktionen kan blive hurtigere og mere pladsbesparende, hvis man tilføjer en generator funktion til den, sådan at den ikke behøver at generere hele powersettet på en gang. Men jeg har ikke eksperimenteret med dette endnu.

Derudover er der også en ulempe ved at begge funktioner kalder isMinimal-funktionen ofte, i stedet for at tjekke om kompetencerne er dækket inkrementielt.
