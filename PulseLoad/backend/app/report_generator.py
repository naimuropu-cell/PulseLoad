from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)

from reportlab.lib.styles import getSampleStyleSheet

from reportlab.lib.pagesizes import letter

from datetime import datetime


def generate_report(data):

    filename = "pulseload_report.pdf"

    doc = SimpleDocTemplate(
        filename,
        pagesize=letter
    )

    styles = getSampleStyleSheet()

    elements = []

    title = Paragraph(
        "PulseLoad Test Report",
        styles["Title"]
    )

    elements.append(title)

    elements.append(Spacer(1, 20))

    fields = [

        f"Target URL: {data.get('url')}",
        f"Users: {data.get('users')}",

        f"Success: {data.get('success')}",
        f"Failed: {data.get('failed')}",

        f"Average Response Time: {data.get('avg_response')}s",

        f"Total Time: {data.get('total_time')}s",

        f"Generated At: {datetime.now()}"

    ]

    for field in fields:

        p = Paragraph(
            field,
            styles["BodyText"]
        )

        elements.append(p)

        elements.append(Spacer(1, 12))

    doc.build(elements)

    return filename