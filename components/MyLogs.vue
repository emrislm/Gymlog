<template>
  <div class="flex justify-between items-center mb-4">
    <h1 class="text-2xl font-bold">Mijn logs</h1>
  </div>
  <div class="flex justify-between items-center mb-4">
    <div class="flex gap-2 sm:gap-4 items-center">
      <DatePicker v-model="filterDate" showButtonBar dateFormat="dd/mm/yy">
        <template #date="slotProps">
          <strong
            v-if="logs.some(log => isSameDay(new Date(log.date), new Date(slotProps.date.year, slotProps.date.month, slotProps.date.day)))"
            style="color: cyan;">
            {{ slotProps.date.day }}
          </strong>
          <template v-else>{{ slotProps.date.day }}</template>
        </template>
      </DatePicker>

      <Button icon="pi pi-sync" severity="contrast" rounded variant="outlined" @click="getUserLogs" />
    </div>
    <Button icon="pi pi-plus" @click="openNewLog" />
  </div>
  <div v-if="!isLoading" class="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
    <Log :logs="filteredLogs" @edit-log="handleEditLog" @delete-log="handleDeleteLog" />
  </div>
  <div v-else class="card flex justify-center">
    <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="8" fill="transparent" animationDuration=".5s" />
  </div>

  <DialogsAddLog :visible="showLogDialog" @update:visible="handleDialogClose" :exercises="exercises"
    :selected-exercise="selectedExercise" @update:selected-exercise="selectedExercise = $event"
    :log-object="newLogObject" @update:log-object="newLogObject = $event" :is-edit="!!editLogId" @save="saveLog" />

  <DialogsDelete :visible="showConfirmDeleteLog" @update:visible="showConfirmDeleteLog = $event" @confirmDeleteLog="confirmDeleteLog" />
</template>

<script setup lang="ts">
/* IMPORTS */
import type { Log } from '@/types/types';
import { useEventBus } from '@/composables/useEventBus';
import { isSameDay } from '@/types/helper';

/* CONSTANTS */
const { pb, getLogs, addLog, updateLog, deleteLog, getExercises } = await usePB();
const { refreshStats } = useEventBus();
const isLoading = ref(true);
const logs = ref<any[]>([]);
const showLogDialog = ref(false);
const showConfirmDeleteLog = ref(false);
const editLogId = ref<string | null>(null);
const deleteLogId = ref<string | null>(null);

const selectedExercise = ref<any>({});
const exercises = ref<any[]>([]);

const filterDate = ref<Date>(new Date());

const newLogObject = ref<Log>({});

/* COMPUTED PROPERTIES */
const filteredLogs = computed(() => {
  if (!logs.value) return [];

  return logs.value.filter((log) => {
    const logDate = new Date(log.date);
    const filterDateValue = new Date(filterDate.value);

    return logDate.getFullYear() === filterDateValue.getFullYear() &&
      logDate.getMonth() === filterDateValue.getMonth() &&
      logDate.getDate() === filterDateValue.getDate();
  });
});

/* FUNCTIONS */
const stripHtml = (html: string) => {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
};

const getUserLogs = async () => {
  isLoading.value = true;
  logs.value = [];
  const logsResult = await getLogs(pb.authStore.record?.id || '');
  if (logsResult.success) {
    logs.value = logsResult.data.map(log => ({
      ...log,
      remarks: log.remarks ? stripHtml(log.remarks) : ''
    }));
    isLoading.value = false;
  }
  else console.error(logsResult.error);
};

const getAllExercises = async () => {
  const exercisesResult = await getExercises();
  if (exercisesResult.success) {
    exercises.value = exercisesResult.data;
  } else console.error(exercisesResult.error);
};

const resetLogForm = () => {
  editLogId.value = null;
  selectedExercise.value = {};
  newLogObject.value = {
    date: new Date().toISOString().toString(),
    exercise: '',
    reps: null,
    sets: null,
    user: pb.authStore.record?.id || '',
    weight: null,
    remarks: '',
    rating: 0,
  };
};

const openNewLog = () => {
  resetLogForm();
  showLogDialog.value = true;
};

const handleDialogClose = (visible: boolean) => {
  showLogDialog.value = visible;
  if (!visible) resetLogForm();
};

const findExerciseOption = (exerciseId: string) => {
  for (const group of exercises.value) {
    const found = group.items.find((item: { value: string }) => item.value === exerciseId);
    if (found) return found;
  }
  return null;
};

const handleEditLog = (log: any) => {
  const exerciseId = log.exercise || log.expand?.exercise?.id;
  editLogId.value = log.id;
  selectedExercise.value = findExerciseOption(exerciseId) ?? {
    label: log.expand?.exercise?.name,
    value: exerciseId,
  };
  newLogObject.value = {
    weight: log.weight,
    sets: log.sets,
    reps: log.reps,
    remarks: log.remarks || '',
    rating: log.rating ?? 0,
    date: log.date,
    exercise: exerciseId,
    user: log.user,
  };
  showLogDialog.value = true;
};

const handleDeleteLog = (logId: string) => {
  deleteLogId.value = logId;
  showConfirmDeleteLog.value = true;
};

const confirmDeleteLog = async () => {
  if (!deleteLogId.value) return;

  await deleteLog(deleteLogId.value);
  await getUserLogs();
  refreshStats();

  showConfirmDeleteLog.value = false;
  deleteLogId.value = null;
};

const saveLog = async () => {
  newLogObject.value.exercise = selectedExercise.value.value;

  if (editLogId.value) {
    await updateLog(editLogId.value, {
      exercise: newLogObject.value.exercise,
      weight: newLogObject.value.weight,
      sets: newLogObject.value.sets,
      reps: newLogObject.value.reps,
      remarks: newLogObject.value.remarks,
      rating: newLogObject.value.rating,
    });
  } else {
    newLogObject.value.user = pb.authStore.record?.id;
    newLogObject.value.date = new Date().toISOString().toString();
    await addLog(newLogObject.value);
  }

  await getUserLogs();
  refreshStats();
  showLogDialog.value = false;
  resetLogForm();
};

const init = async () => {
  await getUserLogs();
  await getAllExercises();
};

init();
</script>
