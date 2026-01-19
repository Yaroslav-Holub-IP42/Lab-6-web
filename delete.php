<?php
$data = json_decode(file_get_contents('data.json'), true);
$id = $_POST['id'];
foreach ($data as $key => $item) {
  if ($item['id'] == $id) {
    unset($data[$key]);
    break;
  }
}
$data = array_values($data); // reindex
file_put_contents('data.json', json_encode($data));
echo 'deleted';
?>