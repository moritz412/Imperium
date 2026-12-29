# name saat grund
while read n s g; do [ -f neu/kopf_$n.npz ] && continue; f=$(ls /tmp/ges*/${n}_s$s.webp 2>/dev/null|head -1); [ -z "$f" ] && { echo "fehlt $n"; continue; }
python3 -c "import cv2,sys;I=cv2.imread('$f');cv2.imwrite('neu/$n.jpg',cv2.resize(I,(1024,1024)),[1,93])"
python3 foto_kopf.py neu/$n.jpg $g neu/kopf_$n.npz 2>&1|grep -E "^5 |GP|Error"|sed "s/^/$n /"; done <<'L'
m_germ_jung 1 jung
m_kelt_rot 1 breit
m_nord_alt 2 alt
m_ital_alt 2 alt
m_iber 1 kantig
m_griech 3 kraeftig
m_berber 1 schmal
m_arab 1 breit
m_pers 3 kantig
m_westafr 2 af_reif
m_habescha 3 af_reif
m_nub 2 af_reif
m_ind 3 breit
m_han 3 as_reif
m_kor 1 as_reif
m_jap_alt 3 as_reif
m_mongol 3 as_reif
m_meso 2 schmal
m_and 1 hager
m_prae 3 alt
f_med 2 f_jung
f_nord 2 f_jung
f_afr 2 f_jung
L
