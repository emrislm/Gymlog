<template>
	<Card
		v-if="logs.length > 0"
		v-for="log in logs"
		class="border hover:transition-colors duration-200 cursor-pointer"
		:style="{
			borderColor: `color-mix(in srgb, ${log.expand.exercise.expand.body_part.color} 50%, black)`,
			'--hover-color': `color-mix(in srgb, ${log.expand.exercise.expand.body_part.color} 15%, black)`,
		}"
		:class="['hover:!bg-[var(--hover-color)]']"
		@click="emit('edit-log', log)"
		:key="log.id"
	>
		<template #title>
			<div class="flex justify-between mb-2">
				<span class="truncate mr-2">{{ log.expand.exercise.name }}</span>
				<Tag :value="log.expand.exercise.expand.body_part.name" :style="{ backgroundColor: log.expand.exercise.expand.body_part.color, height: 'min-content' }" rounded />
			</div>
		</template>
		<template #content>
			<div class="flex flex-col gap-2 mb-2">
				<div class="flex justify-between">
					<span class="font-semibold mr-2">Gewicht</span>
					<span>{{ log.weight }} kg</span>
				</div>
				<div class="flex justify-between">
					<span class="font-semibold mr-2">Sets</span>
					<span>{{ log.sets }}</span>
				</div>
				<div class="flex justify-between">
					<span class="font-semibold mr-2">Reps</span>
					<span>{{ log.reps }}</span>
				</div>
				<div class="flex justify-between">
					<span class="font-semibold mr-2">Opmerking</span>
					<span class="truncate italic">{{ log.remarks ? log.remarks : "/" }}</span>
				</div>
				<div class="flex justify-between">
					<span class="font-semibold mr-2">Rating</span>
					<span>{{ log.rating }}/5</span>
				</div>
			</div>
		</template>
		<template #footer>
			<div class="flex justify-between items-center">
				<Button icon="pi pi-trash" severity="danger" rounded text size="small" aria-label="Verwijder log" @click.stop="emit('delete-log', log.id)" />
				<span class="text-sm text-gray-500">{{ parseDateToTime(log.created) }}</span>
			</div>
		</template>
	</Card>
	<div v-else class="flex justify-center">
		<span class="text-lg font-semibold">Geen loggen gevonden voor deze dag</span>
	</div>
</template>

<script setup lang="ts">
	defineProps<{
		logs: any[];
	}>();

	const emit = defineEmits<{
		"edit-log": [log: any];
		"delete-log": [logId: string];
	}>();

	const parseDateToTime = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	};
</script>
