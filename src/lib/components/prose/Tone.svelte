<script lang="ts">
	// A colour word that differs between the two editions: what is ivory on the night sky is dark ink on
	// the paper of the day. “the <Tone night="white" day="dark" /> bead”. (app.css hides one of the two.)
	let { night, day }: { night: string; day: string } = $props();
</script>

<span class="tone-night">{night}</span><span class="tone-day">{day}</span>
