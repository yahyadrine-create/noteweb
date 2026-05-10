import pdfplumber

with pdfplumber.open('Sujet_Projet_Notes_Personnelles.pdf') as pdf:
    text = ''
    for page in pdf.pages:
        text += page.extract_text() + '\n'
    print(text)