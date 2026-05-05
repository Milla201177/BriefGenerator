const questions = [
  {
    title: "What is the main job the future website or app should do?",
    stepLabel: "Defining the main goal",
    fields: ["goal"],
  },
  {
    title: "Who is your target audience? Describe them briefly.",
    stepLabel: "Clarifying the audience",
    fields: ["audience"],
  },
  {
    title: "Choose three words that best describe the desired style (from the list or your own)",
    stepLabel: "Defining the style direction",
    fields: ["style1", "style2", "style3"],
  },
  {
    title: "Which of these directions feels closest to what you want?",
    stepLabel: "Choosing the overall mood",
    fields: ["direction"],
  },
  {
    title: "Share 1-2 links to projects you like for their style or functionality",
    stepLabel: "Collecting references",
    fields: ["references"],
  },
  {
    title: "Which elements or pages must be included?",
    stepLabel: "Listing required sections",
    fields: ["mustHave"],
  },
];

const form = document.querySelector("#brief-form");
const steps = Array.from(document.querySelectorAll(".step"));
const stepCurrent = document.querySelector("#step-current");
const stepTitle = document.querySelector(".step-title");
const progressBar = document.querySelector("#progress-bar");
const errorMessage = document.querySelector("#error-message");
const backButton = document.querySelector("#back-button");
const nextButton = document.querySelector("#next-button");
const submitButton = document.querySelector("#submit-button");
const resultCard = document.querySelector("#result-card");
const resultBody = document.querySelector("#result-body");
const copyButton = document.querySelector("#copy-button");
const restartButton = document.querySelector("#restart-button");
const copyState = document.querySelector("#copy-state");
const chipButtons = Array.from(document.querySelectorAll(".chip-button"));

let currentStep = 0;

const getField = (name) => form.elements.namedItem(name);

const styleFieldNames = ["style1", "style2", "style3"];

const formatStyleWords = () =>
  styleFieldNames
    .map((name) => getField(name).value.trim())
    .filter(Boolean)
    .join(", ");

const getSelectedDirection = () => {
  const selected = form.querySelector('input[name="direction"]:checked');
  return selected ? selected.value : "";
};

const resultEntries = () => [
  {
    title: questions[0].title,
    value: getField("goal").value.trim(),
  },
  {
    title: questions[1].title,
    value: getField("audience").value.trim(),
  },
  {
    title: questions[2].title,
    value: formatStyleWords(),
  },
  {
    title: questions[3].title,
    value: getSelectedDirection(),
  },
  {
    title: questions[4].title,
    value: getField("references").value.trim(),
  },
  {
    title: questions[5].title,
    value: getField("mustHave").value.trim(),
  },
];

const resultText = () =>
  ["Project Brief", ""]
    .concat(resultEntries().flatMap((entry) => [entry.title, entry.value, ""]))
    .join("\n")
    .trim();

const validateStep = (stepIndex) => {
  const { fields } = questions[stepIndex];

  for (const fieldName of fields) {
    const field = getField(fieldName);

    if (field instanceof RadioNodeList) {
      if (!field.value.trim()) {
        errorMessage.textContent = "Choose an option before moving on.";
        return false;
      }
      continue;
    }

    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
      continue;
    }

    if (!field.value.trim()) {
      field.focus();
      errorMessage.textContent = "Fill in your answer to continue.";
      return false;
    }
  }

  errorMessage.textContent = "";
  return true;
};

const toggleStep = (stepIndex) => {
  currentStep = stepIndex;

  steps.forEach((step, index) => {
    const isActive = index === stepIndex;
    step.classList.toggle("is-active", isActive);
    step.hidden = !isActive;
  });

  stepCurrent.textContent = String(stepIndex + 1);
  stepTitle.textContent = questions[stepIndex].stepLabel;
  progressBar.style.width = `${((stepIndex + 1) / questions.length) * 100}%`;
  backButton.hidden = stepIndex === 0;
  nextButton.hidden = stepIndex === questions.length - 1;
  submitButton.hidden = stepIndex !== questions.length - 1;
  copyState.textContent = "";
  copyState.classList.remove("is-visible");
};

const renderResult = () => {
  resultBody.innerHTML = "";

  for (const entry of resultEntries()) {
    const item = document.createElement("section");
    item.className = "result-item";

    const title = document.createElement("h3");
    title.textContent = entry.title;

    const answer = document.createElement("p");
    answer.textContent = entry.value;

    item.append(title, answer);
    resultBody.append(item);
  }
};

const showResult = () => {
  renderResult();
  form.hidden = true;
  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
};

const resetApp = () => {
  form.reset();
  form.hidden = false;
  resultCard.hidden = true;
  errorMessage.textContent = "";
  copyState.textContent = "";
  copyState.classList.remove("is-visible");
  toggleStep(0);
};

const fillNextStyleField = (value) => {
  for (const name of styleFieldNames) {
    const field = getField(name);
    if (!field.value.trim()) {
      field.value = value;
      field.focus();
      return;
    }
  }

  getField(styleFieldNames[styleFieldNames.length - 1]).value = value;
  getField(styleFieldNames[styleFieldNames.length - 1]).focus();
};

chipButtons.forEach((button) => {
  button.addEventListener("click", () => {
    fillNextStyleField(button.dataset.chipValue || "");
    errorMessage.textContent = "";
  });
});

nextButton.addEventListener("click", () => {
  if (!validateStep(currentStep)) {
    return;
  }

  toggleStep(currentStep + 1);
});

backButton.addEventListener("click", () => {
  errorMessage.textContent = "";
  toggleStep(currentStep - 1);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateStep(currentStep)) {
    return;
  }

  showResult();
});

copyButton.addEventListener("click", async () => {
  const text = resultText();

  try {
    await navigator.clipboard.writeText(text);
    copyState.textContent = "Brief copied";
    copyState.classList.add("is-visible");
  } catch (error) {
    const fallbackField = document.createElement("textarea");
    fallbackField.value = text;
    document.body.append(fallbackField);
    fallbackField.select();
    document.execCommand("copy");
    fallbackField.remove();
    copyState.textContent = "Brief copied";
    copyState.classList.add("is-visible");
  }
});

restartButton.addEventListener("click", resetApp);

form.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) {
    return;
  }

  const activeStep = steps[currentStep];
  if (!activeStep || !activeStep.contains(event.target)) {
    return;
  }

  if (
    event.target instanceof HTMLTextAreaElement ||
    event.target instanceof HTMLInputElement
  ) {
    event.preventDefault();

    if (currentStep === questions.length - 1) {
      form.requestSubmit();
      return;
    }

    nextButton.click();
  }
});

toggleStep(0);
