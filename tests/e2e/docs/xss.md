# XSS denemesi

<img src="x" onerror="window.__xss = 1">

<script>window.__xss = 2</script>

[tıkla](javascript:window.__xss=3)

<iframe src="javascript:parent.__xss=4"></iframe>
