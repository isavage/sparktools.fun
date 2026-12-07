import { $ } from '../../lib/helpers.js'

export function renderUnitConverter(container) {
  const units = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.34 },
    weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, st: 6.35029 },
    temperature: { c: 'c', f: 'f', k: 'k' },
    area: { sqm: 1, sqkm: 1000000, sqft: 0.092903, sqyd: 0.836127, acre: 4046.86, ha: 10000 },
    volume: { l: 1, ml: 0.001, gal: 3.78541, qt: 0.946353, cup: 0.236588, floz: 0.0295735 }
  }
  container.innerHTML = `
    <div class="form-group"><label>Category</label><select class="tool-select" id="cat"><option value="length">Length</option><option value="weight">Weight</option><option value="temperature">Temperature</option><option value="area">Area</option><option value="volume">Volume</option></select></div>
    <div class="form-group" style="display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:end;">
      <div><label>From</label><input type="number" class="tool-input" id="fromval" value="1"></div>
      <button class="btn btn-ghost" id="swap" style="padding:10px 12px;margin-top:22px;">⇄</button>
      <div><label>To</label><input type="number" class="tool-input" id="toval" readonly></div>
      <div><select class="tool-select" id="fromunit"></select></div>
      <div></div>
      <div><select class="tool-select" id="tounit"></select></div>
    </div>
  `
  function populate() {
    const cat = $('#cat').value
    const opts = Object.keys(units[cat]).map(u => `<option value="${u}">${u}</option>`).join('')
    $('#fromunit').innerHTML = opts
    $('#tounit').innerHTML = opts
    $('#tounit').selectedIndex = 1
  }
  function convert() {
    const cat = $('#cat').value
    const val = +$('#fromval').value
    const fu = $('#fromunit').value
    const tu = $('#tounit').value
    let result
    if (cat === 'temperature') {
      let c
      if (fu === 'c') c = val
      else if (fu === 'f') c = (val - 32) * 5 / 9
      else if (fu === 'k') c = val - 273.15
      if (tu === 'c') result = c
      else if (tu === 'f') result = c * 9 / 5 + 32
      else if (tu === 'k') result = c + 273.15
    } else {
      result = val * units[cat][fu] / units[cat][tu]
    }
    $('#toval').value = parseFloat(result.toFixed(6))
  }
  populate()
  ;['cat','fromval','fromunit','tounit'].forEach(id => $(`#${id}`).addEventListener('input', convert))
  $('#swap').addEventListener('click', () => {
    const tmp = $('#fromunit').value
    $('#fromunit').value = $('#tounit').value
    $('#tounit').value = tmp
    convert()
  })
  convert()
}