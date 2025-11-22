<script>
  let { date } = $props()
</script>

{new Date(date).toLocaleDateString('en-us', { month: 'long', day: 'numeric', year: 'numeric'})}