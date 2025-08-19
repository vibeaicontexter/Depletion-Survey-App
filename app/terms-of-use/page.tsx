"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, FileText, Shield, Users, Database } from "lucide-react"
import { useRouter } from "next/navigation"

export default function TermsOfUse() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" onClick={() => router.back()} className="professional-hover">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">Terms of Use</h1>
            <p className="text-muted-foreground font-sans">Educational and Research Guidelines</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <FileText className="h-5 w-5 text-primary" />
                Purpose and Scope
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-sans text-muted-foreground">
              <p>
                This Fisheries Survey Manager application is designed for educational and research purposes in fisheries
                biology, aquatic ecology, and related scientific disciplines. It is intended for use by technical
                colleges, universities, research institutions, and qualified field biologists.
              </p>
              <p>
                The application facilitates the collection, analysis, and management of electrofishing depletion survey
                data in accordance with established scientific protocols and best practices.
              </p>
            </CardContent>
          </Card>

          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Users className="h-5 w-5 text-primary" />
                Authorized Users
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-sans text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Eligible Users Include:</h4>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Students enrolled in fisheries, aquatic biology, or related programs</li>
                  <li>Faculty and instructors at accredited educational institutions</li>
                  <li>Research scientists and field biologists</li>
                  <li>Government agency personnel conducting fisheries assessments</li>
                  <li>Certified environmental consultants</li>
                </ul>
              </div>
              <p className="text-sm bg-muted p-3 rounded-md">
                <strong>Note:</strong> Users must have appropriate training in electrofishing techniques, safety
                protocols, and fish handling procedures before conducting field surveys.
              </p>
            </CardContent>
          </Card>

          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Database className="h-5 w-5 text-primary" />
                Data Use and Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-sans text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Data Collection:</h4>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>All data must be collected following established scientific protocols</li>
                  <li>Users are responsible for obtaining necessary permits and permissions</li>
                  <li>Environmental and safety guidelines must be strictly followed</li>
                  <li>Data accuracy and integrity are the responsibility of the user</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Data Sharing:</h4>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Data may be used for educational, research, and publication purposes</li>
                  <li>Sensitive location data should be protected and anonymized when appropriate</li>
                  <li>Users should acknowledge data sources in publications and presentations</li>
                  <li>Commercial use of data requires explicit permission</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Shield className="h-5 w-5 text-primary" />
                Safety and Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-sans text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Safety Requirements:</h4>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>All team members must be trained in electrofishing safety protocols</li>
                  <li>Proper personal protective equipment (PPE) must be used at all times</li>
                  <li>At least two team members must be certified in CPR and first aid</li>
                  <li>Equipment must be regularly inspected and maintained</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Regulatory Compliance:</h4>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Users must obtain all required permits before conducting surveys</li>
                  <li>Follow local, state, and federal regulations for fish sampling</li>
                  <li>Respect endangered species protections and seasonal restrictions</li>
                  <li>Report any incidents or violations to appropriate authorities</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="professional-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <FileText className="h-5 w-5 text-primary" />
                Disclaimer and Limitations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 font-sans text-muted-foreground">
              <p>
                This application is provided "as is" for educational and research purposes. While every effort has been
                made to ensure accuracy and reliability, users are responsible for validating results and following
                established scientific protocols.
              </p>
              <p>
                The developers and distributors of this application are not liable for any damages, injuries, or losses
                resulting from its use. Users assume all risks associated with field work and data collection
                activities.
              </p>
              <div className="bg-muted p-4 rounded-md">
                <p className="text-sm">
                  <strong>Created by Michael Stocklin 2025</strong>
                  <br />
                  For technical support or questions about these terms, please contact your institution's fisheries
                  program coordinator.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
